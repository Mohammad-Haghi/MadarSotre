"use client"

import { useActionState, useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { clx } from "@medusajs/ui"
import type { HttpTypes } from "@medusajs/types"

import { submitBankReceipt } from "@lib/data/bank-orders"
import { Link } from "@i18n/navigation"
import { StarOrnament } from "@modules/common/components/ornaments"

/** Where each bank payment status sits on the three-step tracker. */
const STAGES: Record<string, number> = {
  awaiting_payment: 1,
  awaiting_approval: 2,
  paid: 3,
}

const STATUS_TONE: Record<string, string> = {
  awaiting_payment: "bg-store-clay/10 text-store-clay",
  awaiting_approval: "bg-store-gold/25 text-store-gold-deep",
  paid: "bg-store-emerald/10 text-store-emerald-soft",
}

const STATUS_DESC: Record<string, string> = {
  awaiting_payment: "awaiting_paymentDesc",
  awaiting_approval: "awaiting_approvalDesc",
  paid: "paidDesc",
  no_payment_required: "noPaymentDesc",
}

const CheckIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
    <path
      d="m5 12.5 4.5 4.5L19 7.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const stepTone = (state: "done" | "active" | "todo") =>
  clx(
    "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold transition-colors",
    {
      "border-store-emerald bg-store-emerald text-store-gold-light": state === "done",
      "border-store-gold bg-store-gold-soft text-store-emerald": state === "active",
      "border-ui-border-base bg-[#fbf5e8] text-ui-fg-muted": state === "todo",
    }
  )

export default function BankPayment({
  order,
  compact = false,
}: {
  order: HttpTypes.StoreOrder
  compact?: boolean
}) {
  const t = useTranslations("BankOrders")
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [fileName, setFileName] = useState("")

  const [error, action, pending] = useActionState<string | null, FormData>(
    async (previous, form) => {
      const result = await submitBankReceipt(order.id, previous, form)
      if (result === null) {
        setOpen(false)
        setFileName("")
        router.refresh()
      }
      return result
    },
    null
  )

  const status = String(order.metadata?.bank_payment_status || "")
  if (!status) return null

  const canceled = order.status === "canceled"
  const label = t.has(status) ? t(status) : status
  const stage = canceled ? 0 : STAGES[status] ?? 0
  const canPay = !canceled && status === "awaiting_payment"
  const descKey = canceled ? "canceledDesc" : STATUS_DESC[status]

  // Inside an order card on the list, the form stays on the order page.
  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-store-gold/35 bg-[#fbf5e8] px-4 py-3">
        <span
          className={clx(
            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold",
            canceled ? "bg-ui-bg-component text-ui-fg-muted" : STATUS_TONE[status] ?? "bg-ui-bg-component text-ui-fg-subtle"
          )}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {label}
        </span>
        {canPay && (
          <Link
            href={`/account/orders/details/${order.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-store-emerald px-4 py-1.5 text-xs font-bold text-store-ivory transition-colors hover:bg-store-emerald-soft"
          >
            {t("goToOrder")}
          </Link>
        )}
      </div>
    )
  }

  const steps = [
    { key: "stepOrder" as const, state: "done" as const },
    {
      key: "stepPay" as const,
      state: stage >= 2 ? ("done" as const) : stage === 1 ? ("active" as const) : ("todo" as const),
    },
    {
      key: "stepConfirm" as const,
      state: stage >= 3 ? ("done" as const) : stage === 2 ? ("active" as const) : ("todo" as const),
    },
  ]

  return (
    <section
      className="relative overflow-hidden rounded-[1.5rem] border border-store-gold/50 bg-[#fffdf7] p-5 small:p-7"
      data-testid="bank-payment"
    >
      <div
        aria-hidden="true"
        className="store-soft-pattern pointer-events-none absolute inset-0 opacity-[0.04]"
      />
      <div className="relative flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
            <StarOrnament
              className="h-5 w-5 shrink-0 text-store-gold-deep"
              strokeWidth={2}
            />
            {t("paymentTitle")}
          </h2>
          <span
            className={clx(
              "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold",
              canceled
                ? "bg-ui-bg-component text-ui-fg-muted"
                : STATUS_TONE[status] ?? "bg-ui-bg-component text-ui-fg-subtle"
            )}
          >
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            {label}
          </span>
        </div>

        {!canceled && (
          <ol className="flex items-start" aria-label={t("paymentTitle")}>
            {steps.map((step, index) => (
              <li
                key={step.key}
                className={clx("flex items-start", index < steps.length - 1 && "flex-1")}
              >
                <span className="flex w-16 shrink-0 flex-col items-center gap-1.5">
                  <span className={stepTone(step.state)}>
                    {step.state === "done" ? <CheckIcon /> : index + 1}
                  </span>
                  <span
                    className={clx(
                      "whitespace-nowrap text-[11px] font-semibold",
                      step.state === "todo" ? "text-ui-fg-muted" : "text-ui-fg-base"
                    )}
                  >
                    {t(step.key)}
                  </span>
                </span>
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={clx(
                      "mt-[1.05rem] h-px min-w-4 flex-1",
                      step.state === "done" ? "bg-store-emerald" : "bg-ui-border-base"
                    )}
                  />
                )}
              </li>
            ))}
          </ol>
        )}

        <div className="flex flex-col gap-1.5">
          {descKey && (
            <p className="text-[15px] leading-8 text-ui-fg-subtle">{t(descKey)}</p>
          )}
          {order.metadata?.pickup_location ? (
            <p className="text-sm text-ui-fg-subtle">
              {t("pickupValue", {
                location: String(order.metadata.pickup_location),
              })}
            </p>
          ) : null}
          {stage !== 1 && order.metadata?.tracking_code ? (
            <p className="text-sm font-medium text-ui-fg-base">
              {t("trackingValue", { code: String(order.metadata.tracking_code) })}
            </p>
          ) : null}
        </div>

        {canPay && !open && (
          <div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              className="inline-flex min-h-[3rem] items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-7 py-3 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft"
              data-testid="pay-button"
            >
              {t("uploadCta")}
            </button>
          </div>
        )}

        {canPay && open && (
          <form
            action={action}
            className="flex flex-col gap-4 rounded-2xl border border-store-gold/40 bg-[#fbf5e8] p-4 small:p-5"
          >
            <p className="text-sm leading-7 text-ui-fg-subtle">
              {t("instructions")}
            </p>
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ui-fg-base">
              {t("tracking")}
              <input
                name="tracking_code"
                required
                maxLength={100}
                disabled={pending}
                autoComplete="off"
                className="rounded-xl border border-ui-border-base bg-[#fffdf7] px-4 py-2.5 text-sm font-normal text-ui-fg-base outline-none transition focus:border-store-gold focus:ring-2 focus:ring-store-gold/30 disabled:opacity-60"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ui-fg-base">
              {t("receipt")}
              <input
                name="receipt"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                disabled={pending}
                onChange={(event) =>
                  setFileName(event.target.files?.[0]?.name ?? "")
                }
                className="block w-full cursor-pointer rounded-xl border border-dashed border-store-gold/70 bg-[#fffdf7] px-4 py-3 text-sm font-normal text-ui-fg-subtle file:me-3 file:rounded-full file:border-0 file:bg-store-emerald file:px-4 file:py-1.5 file:text-xs file:font-bold file:text-store-ivory focus:border-store-gold focus:outline-none disabled:opacity-60"
              />
            </label>
            {fileName ? (
              <p className="text-xs font-medium text-store-emerald-soft">
                {t("receiptReady")}: {fileName}
              </p>
            ) : (
              <p className="text-xs text-ui-fg-muted">{t("fileHint")}</p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-[2.75rem] items-center justify-center rounded-full bg-store-emerald px-7 py-2.5 text-sm font-bold text-store-ivory transition-colors hover:bg-store-emerald-soft disabled:cursor-not-allowed disabled:opacity-60"
                data-testid="submit-receipt-button"
              >
                {pending ? t("saving") : t("submitReceipt")}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-ui-fg-subtle transition-colors hover:text-ui-fg-base disabled:opacity-60"
              >
                {t("closeForm")}
              </button>
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#fdecea] px-4 py-3 text-sm text-[#8a2c1c]"
              >
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}
