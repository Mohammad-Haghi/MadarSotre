import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { invalid, statuses } from "../../../order-payments/shared";
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const username = String(req.query.username || "")
    .trim()
    .normalize("NFKC")
    .toLowerCase();
  const digits = (value: string) =>
    value
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
      .replace(/[^0-9]/g, "")
      .replace(/^(?:0098|98|0)(?=9)/, "");
  const phone = digits(String(req.query.phone || ""));
  const status = String(req.query.status || "");
  const offset = Number(req.query.offset || 0);
  const limit = 20;
  if (
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    (status && !statuses.includes(status as (typeof statuses)[number]))
  )
    invalid("فیلتر معتبر نیست.");
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION);
  const matching = db("order as o")
    .leftJoin("customer as c", "o.customer_id", "c.id")
    .leftJoin("auth_identity as ai", function () {
      this.on(db.raw("ai.app_metadata->>'customer_id' = o.customer_id"));
    })
    .leftJoin("provider_identity as pi", function () {
      this.on("pi.auth_identity_id", "ai.id").andOnVal(
        "pi.provider",
        "usernamepass"
      );
    })
    .whereNull("o.deleted_at")
    .whereRaw("o.metadata->>'bank_payment_status' IS NOT NULL");
  if (username) matching.whereILike("pi.entity_id", `%${username}%`);
  if (phone)
    matching.whereRaw("regexp_replace(c.phone, '[^0-9]', '', 'g') LIKE ?", [
      `%${phone}%`,
    ]);
  if (status)
    matching.whereRaw("o.metadata->>'bank_payment_status' = ?", [status]);
  const countResult = await matching
    .clone()
    .countDistinct({ count: "o.id" })
    .first();
  const page: { id: string; username: string | null }[] = await matching
    .clone()
    .select("o.id", "pi.entity_id as username")
    .orderBy("o.created_at", "desc")
    .orderBy("o.id", "desc")
    .limit(limit)
    .offset(offset);
  if (!page.length) {
    res.json({
      orders: [],
      count: Number(countResult?.count || 0),
      offset,
      limit,
    });
    return;
  }
  const { data } = await req.scope
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({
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
      ],
      filters: { id: page.map((row) => row.id) },
    });
  const orders = page.map((row) => ({
    ...data.find((order) => order.id === row.id),
    username: row.username || "",
  }));
  res.json({ orders, count: Number(countResult?.count || 0), offset, limit });
}
