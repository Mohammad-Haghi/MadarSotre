"use client"

import { useActionState } from "react"
import { useTranslations } from "next-intl"

import { finalizePickupOrder } from "@lib/data/bank-orders"
import { Link } from "@i18n/navigation"
import { StarOrnament } from "@modules/common/components/ornaments"

const locations = ["golestan", "sayami"] as const

const StoreIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-5 w-5"
  >
    <path d="M4 10 5.5 4h13L20 10" />
    <path d="M4 10v10h16V10" />
    <path d="M4 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 4 0" />
    <path d="M9.5 20v-5h5v5" />
  </svg>
)

export default function PickupOrder({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("BankOrders")
  const tc = useTranslations("CheckoutPage")
  const [error, action, pending] = useActionState(finalizePickupOrder, null)

  if (!signedIn) {
    return (
      <section className="rounded-[1.5rem] border border-store-gold/45 bg-[#fbf5e8] p-5 small:p-7">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
          <StarOrnament
            className="h-5 w-5 shrink-0 text-store-gold-deep"
            strokeWidth={2}
          />
          {tc("signInTitle")}
        </h2>
        <p className="mt-2 text-[15px] leading-8 text-ui-fg-subtle">
          {tc("signInBody")}
        </p>
        <Link
          href="/account"
          className="mt-5 inline-flex min-h-[3rem] items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-7 py-3 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft"
          data-testid="checkout-sign-in"
        >
          {tc("signInCta")}
        </Link>
      </section>
    )
  }

  return (
    <form action={action} className="flex flex-col gap-6">
      <section className="rounded-[1.5rem] border border-store-gold/40 bg-[#fffdf7] p-5 small:p-7">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
          <StarOrnament
            className="h-5 w-5 shrink-0 text-store-gold-deep"
            strokeWidth={2}
          />
          {t("pickupTitle")}
        </h2>
        <p className="mt-1.5 text-sm leading-7 text-ui-fg-subtle">
          {t("pickupHint")}
        </p>

        <fieldset disabled={pending} className="mt-5 grid gap-3 xsmall:grid-cols-2">
          <legend className="sr-only">{t("pickup")}</legend>
          {locations.map((location) => (
            <label
              key={location}
              className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-ui-border-base bg-[#fbf5e8] p-4 transition hover:border-store-gold has-[:checked]:border-store-emerald has-[:checked]:bg-store-emerald/[0.06] has-[:checked]:shadow-[0_0_0_1px_#073e36]"
            >
              <input
                type="radio"
                name="pickup_location"
                value={t(location)}
                required
                className="h-5 w-5 shrink-0 accent-[#073e36]"
              />
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-store-emerald text-store-gold-light transition-colors group-has-[:checked]:bg-store-emerald-soft">
                <StoreIcon />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-bold text-ui-fg-base">
                  {t(location)}
                </span>
                <span className="text-xs text-ui-fg-subtle">{t("pickup")}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </section>

      <section className="rounded-[1.5rem] border border-store-gold/40 bg-[#fffdf7] p-5 small:p-7">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
          <StarOrnament
            className="h-5 w-5 shrink-0 text-store-gold-deep"
            strokeWidth={2}
          />
          {t("paymentStepTitle")}
        </h2>
        <p className="mt-3 rounded-2xl bg-[#fbf5e8] px-4 py-3 text-[15px] leading-8 text-ui-fg-subtle">
          {t("laterPayment")}
        </p>

        <button
          type="submit"
          disabled={pending}
          className="mt-6 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-8 py-3.5 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft disabled:cursor-not-allowed disabled:opacity-60 xsmall:w-auto"
          data-testid="finalize-order-button"
        >
          {pending ? t("saving") : t("finalize")}
        </button>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-[#fdecea] px-4 py-3 text-sm text-[#8a2c1c]"
          >
            {error}
          </p>
        )}
      </section>
    </form>
  )
}
