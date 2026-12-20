import { getTranslations } from "next-intl/server"
import type { HttpTypes } from "@medusajs/types"

import DiscountCode from "@modules/checkout/components/discount-code"
import CheckoutTotals from "@modules/checkout/components/checkout-totals"
import { StarOrnament } from "@modules/common/components/ornaments"

export default async function CheckoutSummary({
  cart,
}: {
  cart: HttpTypes.StoreCart
}) {
  const t = await getTranslations("CheckoutPage")

  return (
    <aside className="px-4 pb-8 pt-2 lg:ps-0 lg:py-10">
      <div className="flex flex-col gap-6 rounded-[1.5rem] border border-store-gold/45 bg-[#fffdf7] p-5 shadow-[0_24px_50px_-34px_rgba(7,62,54,0.45)] small:p-7 lg:sticky lg:top-24">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
          <StarOrnament
            className="h-5 w-5 shrink-0 text-store-gold-deep"
            strokeWidth={2}
          />
          {t("summaryTitle")}
        </h2>
        <CheckoutTotals cart={cart} />
        <div className="h-px bg-ui-border-base" />
        <DiscountCode cart={cart} />
        <div className="rounded-2xl border border-store-gold/30 bg-[#fbf5e8] p-4">
          <h3 className="text-sm font-bold text-ui-fg-base">
            {t("paymentNoteTitle")}
          </h3>
          <p className="mt-1 text-sm leading-7 text-ui-fg-subtle">
            {t("paymentNote")}
          </p>
        </div>
      </div>
    </aside>
  )
}
