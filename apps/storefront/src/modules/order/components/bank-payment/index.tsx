"use client"
import { useActionState, useState } from "react"
import { useTranslations } from "next-intl"
import type { HttpTypes } from "@medusajs/types"
import { submitBankReceipt } from "@lib/data/bank-orders"
export default function BankPayment({
  order,
  compact = false,
}: {
  order: HttpTypes.StoreOrder
  compact?: boolean
}) {
  const t = useTranslations("BankOrders")
  const [open, setOpen] = useState(false)
  const [error, action, pending] = useActionState(
    submitBankReceipt.bind(null, order.id),
    null
  )
  const status = String(order.metadata?.bank_payment_status || "")
  if (!status) return null
  return (
    <section className="flex flex-col gap-3 rounded border p-4">
      <p className="font-semibold">{t.has(status) ? t(status) : status}</p>
      {order.metadata?.pickup_location ? (
        <p>
          {t("pickupValue", {
            location: String(order.metadata.pickup_location),
          })}
        </p>
      ) : null}
      {order.status !== "canceled" && status === "awaiting_payment" && (
        <>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="w-fit rounded border px-5 py-2"
          >
            {t("pay")}
          </button>
          {open && (
            <form action={action} className="flex flex-col gap-3">
              <p>{t("instructions")}</p>
              <label>
                {t("tracking")}
                <input
                  name="tracking_code"
                  required
                  maxLength={100}
                  disabled={pending}
                  className="mt-1 w-full rounded border p-2"
                />
              </label>
              <label>
                {t("receipt")}
                <input
                  name="receipt"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  disabled={pending}
                  className="mt-1 block w-full"
                />
              </label>
              <p className="text-sm">{t("fileHint")}</p>
              <button
                type="submit"
                disabled={pending}
                className="rounded border p-3"
              >
                {pending ? t("saving") : t("pay")}
              </button>
              {error && <p role="alert">{error}</p>}
            </form>
          )}
        </>
      )}
      {!compact && order.metadata?.tracking_code ? (
        <p>
          {t("trackingValue", { code: String(order.metadata.tracking_code) })}
        </p>
      ) : null}
    </section>
  )
}
