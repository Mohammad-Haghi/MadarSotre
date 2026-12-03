import { medusaIntegrationTestRunner } from "@medusajs/test-utils";
import {
  createProductsWorkflow,
  createApiKeysWorkflow,
  createRegionsWorkflow,
} from "@medusajs/medusa/core-flows";
import { GET as listBankOrders } from "../../src/api/admin/bank-orders/route";
import { saveCustomerCredentials } from "../../src/auth/customer-credentials";
import { Modules, ProductStatus } from "@medusajs/framework/utils";
import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { handle as pickup } from "../../src/order-payments/pickup";
import { handle as submit } from "../../src/order-payments/submit-receipt";
import { handle as approve } from "../../src/order-payments/approve-receipt";
import { getOrder } from "../../src/order-payments/shared";

jest.setTimeout(180000);
medusaIntegrationTestRunner({
  dbName: "medusa_bank_orders_test",
  testSuite: ({ getContainer, api }) => {
    test("receipt endpoints require authentication", async () => {
      const {
        result: [key],
      } = await createApiKeysWorkflow(getContainer()).run({
        input: {
          api_keys: [
            { title: "Test key", type: "publishable", created_by: "" },
          ],
        },
      });
      const response = await api.post(
        "/store/pickup-orders",
        {},
        {
          headers: { "x-publishable-api-key": key.token },
          validateStatus: () => true,
        }
      );
      expect(response.status).toBe(401);
      const admin = await api.get("/admin/bank-orders", {
        validateStatus: () => true,
      });
      expect(admin.status).toBe(401);
    });
    test("an order without email completes unpaid and captures only after receipt approval", async () => {
      const scope = getContainer();
      const customer = await scope
        .resolve(Modules.CUSTOMER)
        .createCustomers({ phone: "+989120000001" });
      const {
        result: [region],
      } = await createRegionsWorkflow(scope).run({
        input: {
          regions: [
            {
              name: "Test Iran",
              currency_code: "irr",
              countries: ["ir"],
              payment_providers: ["pp_system_default"],
            },
          ],
        },
      });
      await saveCustomerCredentials(scope, customer.id, {
        username: "pickup_tester",
        password: "test-password-123",
      });
      const channel = await scope
        .resolve(Modules.SALES_CHANNEL)
        .createSalesChannels({ name: "Test channel" });
      const fulfillment = scope.resolve(Modules.FULFILLMENT);
      const profile = await fulfillment.createShippingProfiles({
        name: "Test profile",
        type: "default",
      });
      const set = await fulfillment.createFulfillmentSets({
        name: "Test pickup",
        type: "pickup",
        service_zones: [
          {
            name: "Iran",
            geo_zones: [{ type: "country", country_code: "ir" }],
          },
        ],
      });
      await fulfillment.createShippingOptions({
        name: "Test pickup",
        price_type: "flat",
        provider_id: "manual_manual",
        shipping_profile_id: profile.id,
        service_zone_id: set.service_zones[0].id,
        type: { code: "pickup", label: "Pickup", description: "Pickup" },
      });
      const { result: products } = await createProductsWorkflow(scope).run({
        input: {
          products: [
            {
              title: "Test product",
              status: ProductStatus.PUBLISHED,
              shipping_profile_id: profile.id,
              sales_channels: [{ id: channel.id }],
              options: [{ title: "Size", values: ["One"] }],
              variants: [
                {
                  title: "One",
                  options: { Size: "One" },
                  manage_inventory: false,
                  prices: [{ currency_code: "irr", amount: 10000 }],
                },
              ],
            },
          ],
        },
      });
      const cart = await scope.resolve(Modules.CART).createCarts({
        region_id: region.id,
        sales_channel_id: channel.id,
        currency_code: "irr",
        customer_id: customer.id,
        items: [
          {
            title: "Test pickup product",
            product_id: products[0].id,
            variant_id: products[0].variants[0].id,
            quantity: 1,
            unit_price: 10000,
            requires_shipping: true,
          },
        ],
      });
      const req = {
        scope,
        auth_context: { actor_id: customer.id },
        params: {},
        body: { cart_id: cart.id, pickup_location: "گلستان" },
      } as unknown as AuthenticatedMedusaRequest;
      let result: { order: { id: string } };
      const res = {
        json: (value: typeof result) => {
          result = value;
        },
      } as unknown as MedusaResponse;
      await pickup(req as Parameters<typeof pickup>[0], res);
      const id = result!.order.id;
      let order = await getOrder(scope, id, customer.id);
      expect(order.metadata?.bank_payment_status).toBe("awaiting_payment");
      expect(order.metadata?.pickup_location).toBe("گلستان");
      expect(
        order.payment_collections?.[0]?.payments?.[0]?.captured_at
      ).toBeFalsy();
      req.params = { id };
      req.body = {
        image:
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a2ioAAAAASUVORK5CYII=",
        tracking_code: "bank-123",
      };
      await submit(req as Parameters<typeof submit>[0], res);
      order = await getOrder(scope, id, customer.id);
      const fileId = String(order.metadata?.receipt_file_id);
      try {
        expect(order.metadata?.bank_payment_status).toBe("awaiting_approval");
        expect(
          (await scope.resolve(Modules.FILE).getAsBuffer(fileId)).length
        ).toBeGreaterThan(0);
        await approve(req, res);
        order = await getOrder(scope, id, customer.id);
        expect(order.metadata?.bank_payment_status).toBe("paid");
        const listResponse = { json: jest.fn() } as unknown as MedusaResponse;
        await listBankOrders(
          {
            scope,
            query: {
              username: "pickup_tester",
              phone: "09120000001",
              status: "paid",
            },
          } as unknown as Parameters<typeof listBankOrders>[0],
          listResponse
        );
        expect(listResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            count: 1,
            orders: [
              expect.objectContaining({ id, username: "pickup_tester" }),
            ],
          })
        );
        expect(
          order.payment_collections?.[0]?.payments?.[0]?.captured_at
        ).toBeTruthy();
      } finally {
        await scope.resolve(Modules.FILE).deleteFiles(fileId);
      }
    });
  },
});
