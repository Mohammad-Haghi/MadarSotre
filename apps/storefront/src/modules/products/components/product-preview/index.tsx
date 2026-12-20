import { Text } from "@medusajs/ui"
import { getProductPrice } from "@lib/util/get-product-price"
import type { HttpTypes } from "@medusajs/types"
import { Link } from "@i18n/navigation"
import { getOptionValueHex, isColorOption } from "@lib/util/color-option"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"
import { getLocale, getTranslations } from "next-intl/server"

export default async function ProductPreview({
  product,
  isFeatured,
  priority,
  fetchPriority,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  priority?: boolean
  fetchPriority?: "high" | "low" | "auto"
  region: HttpTypes.StoreRegion
}) {
  // const pricedProduct = await listProducts({
  //   regionId: region.id,
  //   queryParams: { id: [product.id!] },
  // }).then(({ response }) => response.products[0])

  // if (!pricedProduct) {
  //   return null
  // }

  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("ProductCard"),
  ])
  const { cheapestPrice } = getProductPrice({
    product,
    locale,
  })

  const usedOptionValueIds = new Set(
    product.variants?.flatMap(
      (v) => v.options?.map((o) => o.id).filter(Boolean) ?? []
    ) ?? []
  )

  const textOptions =
    product.options
      ?.filter((o) => !isColorOption(o))
      .flatMap(
        (o) =>
          o.values
            ?.filter((v) => usedOptionValueIds.has(v.id))
            .map((v) => v.value) ?? []
      ) ?? []

  const colorOptions =
    product.options
      ?.filter((o) => isColorOption(o))
      .flatMap((o) => o.values?.filter((v) => usedOptionValueIds.has(v.id)) ?? [])
      .filter((v) => getOptionValueHex(v) !== undefined) ?? []

  const isOnSale =
    cheapestPrice?.price_type === "sale" &&
    Number(cheapestPrice.percentage_diff) > 0

  return (
    <Link href={`/products/${product.handle}`} className="group block h-full">
      <div className="store-product-card" data-testid="product-wrapper">
        <div className="relative">
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            alt={product.title ?? ""}
            priority={priority}
            fetchPriority={fetchPriority}
            size="full"
            isFeatured={isFeatured}
          />
          {isOnSale && (
            <span className="absolute start-3 top-3 rounded-full bg-store-clay px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              {t("saleBadge", { percent: cheapestPrice.percentage_diff })}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2 px-1.5 pb-1 pt-3.5">
          <Text
            className="break-words text-[15px] font-semibold leading-6 text-ui-fg-base min-w-0"
            data-testid="product-title"
          >
            {product.title}
          </Text>
          <div className="flex items-center justify-between gap-2">
            <div className="flex shrink-0 items-baseline gap-2">
              {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
            </div>
            <div className="flex min-w-0 items-center gap-x-2 overflow-hidden text-ui-tag-neutral-text txt-compact-2xsmall-plus">
              {textOptions.length > 0 && (
                <span className="truncate">{textOptions.join(" · ")}</span>
              )}
              {colorOptions.length > 0 && (
                <span className="flex shrink-0 items-center gap-x-1.5">
                  {colorOptions.map((color) => (
                    <span
                      key={color.id}
                      title={color.value}
                      className="inline-block size-3 rounded-full border border-ui-border-base"
                      style={{ backgroundColor: getOptionValueHex(color) }}
                    />
                  ))}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
