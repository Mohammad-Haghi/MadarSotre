import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { sendReceipt } from "../../../../../order-payments/shared";
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  await sendReceipt(req.scope, req.params.id, res);
}
