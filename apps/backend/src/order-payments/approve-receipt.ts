import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { Modules } from "@medusajs/framework/utils";
import { capturePaymentWorkflow } from "@medusajs/medusa/core-flows";
import { getOrder, invalid } from "./shared";
export async function handle(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  await req.scope
    .resolve(Modules.LOCKING)
    .execute(`receipt:${req.params.id}`, async () => {
      const order = await getOrder(req.scope, req.params.id);
      if (order.metadata?.bank_payment_status === "paid") return;
      if (
        order.status === "canceled" ||
        order.metadata?.bank_payment_status !== "awaiting_approval" ||
        !order.metadata?.receipt_file_id ||
        !order.metadata?.tracking_code
      )
        invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
      const payments =
        order.payment_collections?.flatMap(
          (collection) => collection?.payments || []
        ) || [];
      if (!payments.length)
        invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
      for (const payment of payments) {
        if (!payment) continue;
        if (payment.provider_id !== "pp_system_default" || payment.canceled_at)
          invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
        if (!payment.captured_at)
          await capturePaymentWorkflow(req.scope).run({
            input: { payment_id: payment.id },
          });
      }
      await req.scope
        .resolve(Modules.ORDER)
        .updateOrders(order.id, {
          metadata: {
            ...order.metadata,
            bank_payment_status: "paid",
            receipt_approved_at: new Date().toISOString(),
            receipt_approved_by: req.auth_context.actor_id,
          },
        });
    });
  res.json({ success: true });
}
