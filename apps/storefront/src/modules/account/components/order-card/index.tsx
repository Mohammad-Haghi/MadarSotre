"use client"

import { useMemo } from "react"

import BankPayment from "@modules/order/components/bank-payment"
import OrderStatusBadge from "@modules/order/components/order-status"
import Thumbnail from "@modules/products/components/thumbnail"
import { Link } from "@i18n/navigation"
import { formatDate } from "@lib/util/date"
import { convertToLocale } from "@lib/util/money"
import type { HttpTypes } from "@medusajs/types"
import { useLocale, useTranslations } from "next-intl"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

/** How many item thumbnails fit before the card starts counting the rest. */
const PREVIEW_LIMIT = 4

const OrderCard = ({ order }: OrderCardProps) => {
  const t = useTranslations("OrderCard")
  const tc = useTranslations("Common")
  const locale = useLocale()

  const numberOfLines = useMemo(
    () => order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0,
    [order]
  )

  const preview = order.items?.slice(0, PREVIEW_LIMIT) ?? []
  const remaining = (order.items?.length ?? 0) - preview.length

  return (
    <div
      className="flex flex-col gap-y-4 rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] p-4 transition-shadow hover:shadow-[0_20px_40px_-30px_rgba(7,62,54,0.45)] small:p-6"
      data-testid="order-card"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className="text-large-semi text-ui-fg-base"
          data-testid="order-display-id"
          data-value={order.display_id}
        >
          {tc("orderNumber", { id: order.display_id ?? order.id })}
        </span>
        <OrderStatusBadge kind="fulfillment" status={order.fulfillment_status} />
        {!order.metadata?.bank_payment_status && (
          <OrderStatusBadge kind="payment" status={order.payment_status} />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-2 txt-small text-ui-fg-subtle">
        <span data-testid="order-created-at">
          {formatDate({ date: order.created_at, locale, dateStyle: "medium" })}
        </span>
        <span aria-hidden="true" className="text-ui-border-strong">
          ·
        </span>
        <span className="font-semibold text-ui-fg-base" data-testid="order-amount">
          {convertToLocale({
            amount: order.total,
            currency_code: order.currency_code,
            locale,
          })}
        </span>
        <span aria-hidden="true" className="text-ui-border-strong">
          ·
        </span>
        <span>{t("itemsCount", { count: numberOfLines })}</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {preview.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-x-2"
            data-testid="order-item"
          >
            <div className="w-12 shrink-0">
              <Thumbnail
                thumbnail={item.thumbnail}
                images={[]}
                alt={item.product_title ?? item.title ?? ""}
                size="square"
              />
            </div>
            <span className="txt-small text-ui-fg-subtle">
              <span className="text-ui-fg-base" data-testid="item-title">
                {item.title}
              </span>
              <span className="ms-1" data-testid="item-quantity">
                ×{item.quantity}
              </span>
            </span>
          </div>
        ))}
        {remaining > 0 && (
          <span className="txt-small text-ui-fg-subtle">
            + {remaining} {t("more")}
          </span>
        )}
      </div>

      <BankPayment order={order} compact />

      <div className="flex justify-end">
        <Link
          href={`/account/orders/details/${order.id}`}
          data-testid="order-details-link"
          className="store-pill-link"
        >
          {t("seeDetails")}
        </Link>
      </div>
    </div>
  )
}

export default OrderCard
