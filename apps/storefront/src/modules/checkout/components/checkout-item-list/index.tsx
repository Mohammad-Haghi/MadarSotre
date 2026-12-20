"use client"

import { useState } from "react"
import Image from "next/image"
import type { HttpTypes } from "@medusajs/types"
import { convertToLocale } from "@lib/util/money"
import { updateLineItem } from "@lib/data/cart"
import { useCartUpdate } from "@modules/checkout/context/cart-update-context"
import DeleteButton from "@modules/common/components/delete-button"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import { Link } from "@i18n/navigation"
import { Loader } from "@medusajs/icons"
import { useLocale, useTranslations } from "next-intl"
import { StarOrnament } from "@modules/common/components/ornaments"

interface CheckoutItemListProps {
  cart: HttpTypes.StoreCart
}

function CheckoutItem({
  item,
  currencyCode,
}: {
  item: HttpTypes.StoreCartLineItem
  currencyCode: string
}) {
  const [updating, setUpdating] = useState(false)
  const locale = useLocale()
  const { trackCartUpdate } = useCartUpdate()

  const imageUrl =
    item.thumbnail || item.variant?.product?.images?.[0]?.url || null

  const total = convertToLocale({
    amount: item.total ?? 0,
    currency_code: currencyCode,
    locale,
  })

  const unitPrice = convertToLocale({
    amount: item.unit_price ?? 0,
    currency_code: currencyCode,
    locale,
  })

  const variantTitle = item.variant?.title
  const maxQty = 10

  const changeQuantity = async (quantity: number) => {
    setUpdating(true)
    await trackCartUpdate(() =>
      updateLineItem({ lineId: item.id, quantity })
    ).finally(() => setUpdating(false))
  }

  return (
    <div className="flex flex-col gap-3 py-4 small:flex-row small:items-center small:justify-between">
      <div className="flex min-w-0 items-center gap-x-4">
        <Link
          href={`/products/${item.product_handle}`}
          className="flex-shrink-0"
        >
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-[#f2ebdc]">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={item.product_title ?? ""}
                width={80}
                height={80}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <PlaceholderImage size={24} />
            )}
          </div>
        </Link>

        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-[15px] font-semibold text-ui-fg-base">
            {item.product_title}
          </span>
          {variantTitle && (
            <span className="txt-compact-small text-ui-fg-subtle">
              {variantTitle}
            </span>
          )}
          <DeleteButton id={item.id} data-testid="product-delete-button" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 small:flex-col small:items-end">
        <span className="text-[15px] font-bold text-ui-fg-base">
          {item.quantity > 1 ? `${item.quantity} × ${unitPrice}` : total}
        </span>

        <div className="flex h-9 items-center gap-x-3 rounded-full border border-ui-border-base bg-[#fbf5e8] px-2">
          <button
            type="button"
            onClick={() =>
              item.quantity > 1 && changeQuantity(item.quantity - 1)
            }
            disabled={updating || item.quantity <= 1}
            aria-label="-"
            className="leading-none text-ui-fg-subtle disabled:opacity-40"
          >
            −
          </button>
          <span className="min-w-[16px] text-center text-sm font-semibold text-ui-fg-base">
            {updating ? (
              <Loader className="h-3 w-3 animate-spin" />
            ) : (
              item.quantity
            )}
          </span>
          <button
            type="button"
            onClick={() =>
              item.quantity < maxQty && changeQuantity(item.quantity + 1)
            }
            disabled={updating || item.quantity >= maxQty}
            aria-label="+"
            className="leading-none text-ui-fg-subtle disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutItemList({ cart }: CheckoutItemListProps) {
  const t = useTranslations("CheckoutPage")
  const items = cart.items
    ? [...cart.items].sort((a, b) =>
        (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
      )
    : []

  return (
    <section className="rounded-[1.5rem] border border-store-gold/40 bg-[#fffdf7] p-5 small:p-7">
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
        <StarOrnament
          className="h-5 w-5 shrink-0 text-store-gold-deep"
          strokeWidth={2}
        />
        {t("itemsStep")}
      </h2>
      <div className="mt-2 flex flex-col divide-y divide-ui-border-base">
        {items.map((item) => (
          <CheckoutItem
            key={item.id}
            item={item}
            currencyCode={cart.currency_code}
          />
        ))}
      </div>
    </section>
  )
}
