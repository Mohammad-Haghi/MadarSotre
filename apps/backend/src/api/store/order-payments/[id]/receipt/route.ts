import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { sendReceipt } from "../../../../../order-payments/shared";
export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  await sendReceipt(req.scope, req.params.id, res, req.auth_context.actor_id);
}
