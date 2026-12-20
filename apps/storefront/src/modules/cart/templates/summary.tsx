"use client"

import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import { StarOrnament } from "@modules/common/components/ornaments"
import { Link } from "@i18n/navigation"
import type { HttpTypes } from "@medusajs/types"
import { useTranslations } from "next-intl"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

const Summary = ({ cart }: SummaryProps) => {
  const t = useTranslations("CartSummary")

  return (
    <div className="flex flex-col gap-5 rounded-[1.5rem] border border-store-gold/45 bg-[#fffdf7] p-5 shadow-[0_24px_50px_-34px_rgba(7,62,54,0.45)] small:p-6">
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
        <StarOrnament
          className="h-5 w-5 shrink-0 text-store-gold-deep"
          strokeWidth={2}
        />
        {t("summaryTitle")}
      </h2>
      <CartTotals totals={cart} />
      <div className="h-px bg-ui-border-base" />
      <DiscountCode cart={cart} />
      <p className="rounded-2xl bg-[#fbf5e8] px-4 py-3 text-xs leading-6 text-ui-fg-subtle">
        {t("paymentNote")}
      </p>
      <Link
        href="/checkout"
        data-testid="checkout-button"
        className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-7 py-3.5 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft"
      >
        {t("goToCheckout")}
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
          <path
            d="M19 12H5m0 0 6-6m-6 6 6 6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </div>
  )
}

export default Summary
