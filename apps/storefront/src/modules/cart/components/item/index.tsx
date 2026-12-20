"use client"

import Image from "next/image"
import { useState } from "react"
import { updateLineItem } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import type { HttpTypes } from "@medusajs/types"
import { useLocale } from "next-intl"
import DeleteButton from "@modules/common/components/delete-button"
import ErrorMessage from "@modules/checkout/components/error-message"
import { Link } from "@i18n/navigation"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import { Loader } from "@medusajs/icons"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const locale = useLocale()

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
    setError(null)
    setUpdating(true)
    await updateLineItem({ lineId: item.id, quantity })
      .catch((err) => setError(err.message))
      .finally(() => setUpdating(false))
  }

  if (type === "preview") {
    return (
      <div className="flex items-center gap-x-3" data-testid="product-row">
        <div className="relative flex-shrink-0">
          <Link href={`/products/${item.product_handle}`}>
            <div className="w-[72px] h-[72px] rounded-lg overflow-hidden bg-ui-bg-component border border-ui-border-base flex items-center justify-center">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={item.product_title ?? ""}
                  width={72}
                  height={72}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <PlaceholderImage size={20} />
              )}
            </div>
          </Link>
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-ui-fg-base text-ui-bg-base text-[10px] font-medium flex items-center justify-center leading-none">
            {item.quantity}
          </span>
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-y-0.5">
          <span
            className="txt-compact-medium-plus text-ui-fg-base truncate"
            data-testid="product-title"
          >
            {item.product_title}
          </span>
          {variantTitle && (
            <span className="txt-compact-small text-ui-fg-subtle truncate">
              {variantTitle}
            </span>
          )}
        </div>

        <span className="txt-compact-medium-plus text-ui-fg-base flex-shrink-0">
          {total}
        </span>
      </div>
    )
  }

  return (
    <div data-testid="product-row">
      <div className="flex flex-col gap-3 py-4 small:flex-row small:items-center small:justify-between">
        <div className="flex min-w-0 items-center gap-x-4">
          <Link
            href={`/products/${item.product_handle}`}
            className="flex-shrink-0"
          >
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-[#f2ebdc] small:h-24 small:w-24">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={item.product_title ?? ""}
                  width={96}
                  height={96}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <PlaceholderImage size={24} />
              )}
            </div>
          </Link>

          <div className="flex min-w-0 flex-col gap-1">
            <span
              className="text-[15px] font-semibold text-ui-fg-base"
              data-testid="product-title"
            >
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
          <span
            className="text-[15px] font-bold text-ui-fg-base"
            data-testid="product-unit-price"
          >
            {item.quantity > 1 ? `${item.quantity} × ${unitPrice}` : total}
          </span>

          <div className="flex h-9 items-center gap-x-3 rounded-full border border-ui-border-base bg-[#fbf5e8] px-2">
            <button
              type="button"
              onClick={() =>
                item.quantity > 1 && changeQuantity(item.quantity - 1)
              }
              disabled={updating || item.quantity <= 1}
              className="txt-compact-xlarge-plus leading-none text-ui-fg-subtle disabled:opacity-40"
              data-testid="decrease-qty-button"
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
              className="txt-compact-xlarge-plus leading-none text-ui-fg-subtle disabled:opacity-40"
              data-testid="increase-qty-button"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {error && (
        <ErrorMessage error={error} data-testid="product-error-message" />
      )}
    </div>
  )
}

export default Item
