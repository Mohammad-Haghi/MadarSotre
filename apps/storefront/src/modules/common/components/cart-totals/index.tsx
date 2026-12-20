"use client"

import { convertToLocale } from "@lib/util/money"
import type React from "react"
import { useLocale, useTranslations } from "next-intl"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
  }
}

const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const t = useTranslations("CartTotals")
  const locale = useLocale()
  const {
    currency_code,
    total,
    tax_total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
  } = totals

  const rowClass = "flex items-center justify-between gap-4"
  const valueClass = "text-ui-fg-base"

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2.5 text-sm text-ui-fg-subtle">
        <div className={rowClass}>
          <span>{t("subtotal")}</span>
          <span className={valueClass} data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {convertToLocale({ amount: item_subtotal ?? 0, currency_code, locale })}
          </span>
        </div>
        <div className={rowClass}>
          <span>{t("shipping")}</span>
          <span className={valueClass} data-testid="cart-shipping" data-value={shipping_subtotal || 0}>
            {convertToLocale({ amount: shipping_subtotal ?? 0, currency_code, locale })}
          </span>
        </div>
        {!!discount_subtotal && (
          <div className={rowClass}>
            <span>{t("discount")}</span>
            <span
              className="font-semibold text-store-emerald-soft"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              -{" "}
              {convertToLocale({
                amount: discount_subtotal ?? 0,
                currency_code,
                locale,
              })}
            </span>
          </div>
        )}
        <div className={rowClass}>
          <span>{t("taxes")}</span>
          <span className={valueClass} data-testid="cart-taxes" data-value={tax_total || 0}>
            {convertToLocale({ amount: tax_total ?? 0, currency_code, locale })}
          </span>
        </div>
      </div>
      <div className="h-px w-full bg-ui-border-base" />
      <div className="flex items-center justify-between gap-4 text-ui-fg-base">
        <span className="text-base font-bold">{t("total")}</span>
        <span
          className="text-xl font-extrabold text-store-emerald"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code, locale })}
        </span>
      </div>
    </div>
  )
}

export default CartTotals
