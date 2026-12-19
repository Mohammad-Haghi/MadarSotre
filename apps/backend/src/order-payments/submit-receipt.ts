import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { Modules } from "@medusajs/framework/utils";
import { getOrder, invalid } from "./shared";

export async function handle(
  req: AuthenticatedMedusaRequest<{ image: string; tracking_code: string }>,
  res: MedusaResponse
) {
  const { image, tracking_code } = req.body;
  if (
    typeof tracking_code !== "string" ||
    !tracking_code.trim() ||
    tracking_code.trim().length > 100
  )
    invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
  if (typeof image !== "string" || image.length > 7_000_000)
    invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
  const match =
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(
      image
    );
  if (!match)
    invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
  const bytes = Buffer.from(match[2], "base64");
  const mime = match[1];
  const valid =
    mime === "image/jpeg"
      ? bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
      : mime === "image/png"
      ? bytes
          .subarray(0, 8)
          .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      : bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP";
  if (!valid || bytes.length > 5 * 1024 * 1024 || bytes.length < 12)
    invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
  await req.scope
    .resolve(Modules.LOCKING)
    .execute(`receipt:${req.params.id}`, async () => {
      const order = await getOrder(
        req.scope,
        req.params.id,
        req.auth_context.actor_id
      );
      if (
        order.status === "canceled" ||
        order.metadata?.bank_payment_status !== "awaiting_payment"
      )
        invalid("درخواست معتبر نیست. اطلاعات سفارش و رسید را بررسی کنید.");
      const files = req.scope.resolve(Modules.FILE);
      const file = await files.createFiles({
        filename: `receipt-${order.id}.${mime.split("/")[1]}`,
        mimeType: mime,
        content: match[2],
        access: "private",
      });
      try {
        await req.scope
          .resolve(Modules.ORDER)
          .updateOrders(order.id, {
            metadata: {
              ...order.metadata,
              bank_payment_status: "awaiting_approval",
              tracking_code: tracking_code.trim(),
              receipt_file_id: file.id,
              receipt_mime: mime,
              receipt_submitted_at: new Date().toISOString(),
            },
          });
      } catch (error) {
        await files.deleteFiles(file.id);
        throw error;
      }
    });
  res.json({ success: true });
}
