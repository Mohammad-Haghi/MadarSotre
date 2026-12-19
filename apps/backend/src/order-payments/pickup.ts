import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils";
import {
  completeCartWorkflow,
  createPaymentCollectionForCartWorkflow,
  createPaymentSessionsWorkflow,
  updateCartWorkflow,
} from "@medusajs/medusa/core-flows";
import { invalid, pickupLocations } from "./shared";

export async function handle(
  req: AuthenticatedMedusaRequest<{ cart_id: string; pickup_location: string }>,
  res: MedusaResponse
) {
  const { cart_id, pickup_location } = req.body;
  if (
    typeof cart_id !== "string" ||
    !pickupLocations.includes(
      pickup_location as (typeof pickupLocations)[number]
    )
  )
    invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
  const customerId = req.auth_context.actor_id;
  const result = await req.scope
    .resolve(Modules.LOCKING)
    .execute(`pickup:${cart_id}`, async () => {
      const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
      const {
        data: [cart],
      } = await query.graph({
        entity: "cart",
        fields: [
          "id",
          "customer_id",
          "completed_at",
          "metadata",
          "shipping_methods.id",
          "items.requires_shipping",
          "items.variant.product.shipping_profile.id",
          "payment_collection.id",
        ],
        filters: { id: cart_id },
      });
      if (!cart || cart.customer_id !== customerId)
        throw new MedusaError(
          MedusaError.Types.NOT_FOUND,
          "درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید."
        );
      if (cart.completed_at) {
        const { result } = await completeCartWorkflow(req.scope).run({
          input: { id: cart_id },
        });
        return result;
      }
      const customer = await req.scope
        .resolve(Modules.CUSTOMER)
        .retrieveCustomer(customerId);
      // Store only the pickup location as the delivery address. Customers collect in person.
      const address = {
        first_name: customer.first_name || "",
        last_name: customer.last_name || "",
        phone: customer.phone || "",
        address_1: pickup_location,
        city: pickup_location,
        country_code: "ir",
      };
      await updateCartWorkflow(req.scope).run({
        input: {
          id: cart_id,
          email: customer.email,
          shipping_address: address,
          billing_address: address,
          metadata: {
            ...cart.metadata,
            pickup_location,
            bank_payment_status: "awaiting_payment",
          },
        },
      });
      const profiles = [
        ...new Set(
          (cart.items || [])
            .filter((item) => item?.requires_shipping)
            .map((item) => item?.variant?.product?.shipping_profile?.id)
        ),
      ];
      const { data: options } = await query.graph({
        entity: "shipping_option",
        fields: ["id", "shipping_profile_id", "provider_id", "type.code"],
      });
      const selected = profiles.map((profile) => {
        const available = options.filter(
          (option) =>
            option.shipping_profile_id === profile &&
            option.provider_id === "manual_manual"
        );
        const option =
          available.find((option) => option.type?.code === "pickup") ||
          available[0];
        if (!option)
          invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
        return option;
      });
      const carts = req.scope.resolve(Modules.CART);
      if (cart.shipping_methods?.length)
        await carts.deleteShippingMethods(
          cart.shipping_methods.map((method) => method!.id)
        );
      if (selected.length)
        await carts.addShippingMethods(
          selected.map((option) => ({
            cart_id,
            shipping_option_id: option.id,
            name: pickup_location,
            amount: 0,
            data: { pickup_location },
          }))
        );
      let collectionId = cart.payment_collection?.id;
      if (!collectionId) {
        const { result } = await createPaymentCollectionForCartWorkflow(
          req.scope
        ).run({ input: { cart_id } });
        collectionId = result.id;
      } else {
        const {
          data: [updated],
        } = await query.graph({
          entity: "cart",
          fields: ["total"],
          filters: { id: cart_id },
        });
        await req.scope
          .resolve(Modules.PAYMENT)
          .updatePaymentCollections(collectionId, { amount: updated.total });
      }
      // Authorization reserves the order. Only admin approval captures the manual payment.
      await createPaymentSessionsWorkflow(req.scope).run({
        input: {
          payment_collection_id: collectionId!,
          provider_id: "pp_system_default",
          customer_id: customerId,
        },
      });
      const { result } = await completeCartWorkflow(req.scope).run({
        input: { id: cart_id },
      });
      return result;
    });
  res.json({ order: result });
}
