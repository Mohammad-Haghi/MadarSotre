import type { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils";

export const statuses = [
  "awaiting_payment",
  "awaiting_approval",
  "paid",
  "no_payment_required",
] as const;
export const pickupLocations = ["گلستان", "صیامی"] as const;
export function invalid(message: string): never {
  throw new MedusaError(MedusaError.Types.INVALID_DATA, message);
}
export async function getOrder(
  scope: MedusaContainer,
  id: string,
  customerId?: string
) {
  const {
    data: [order],
  } = await scope.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "order",
    fields: [
      "id",
      "display_id",
      "customer_id",
      "status",
      "metadata",
      "total",
      "currency_code",
      "created_at",
      "customer.phone",
      "customer.first_name",
      "customer.last_name",
      "payment_collections.payments.*",
    ],
    filters: { id },
  });
  if (!order || (customerId && order.customer_id !== customerId))
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید."
    );
  return order;
}
export async function sendReceipt(
  scope: MedusaContainer,
  id: string,
  res: import("@medusajs/framework/http").MedusaResponse,
  customerId?: string
) {
  const order = await getOrder(scope, id, customerId);
  const fileId = order.metadata?.receipt_file_id;
  if (typeof fileId !== "string")
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید."
    );
  const buffer = await scope.resolve(Modules.FILE).getAsBuffer(fileId);
  res.setHeader("Content-Type", String(order.metadata?.receipt_mime));
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.send(buffer);
}
