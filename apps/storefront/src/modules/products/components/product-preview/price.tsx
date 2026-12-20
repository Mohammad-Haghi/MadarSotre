import { Text, clx } from "@medusajs/ui"
import type { VariantPrice } from "types/global"

export default async function PreviewPrice({ price }: { price: VariantPrice }) {
  if (!price) {
    return null
  }

  return (
    <>
      {price.price_type === "sale" && (
        <Text
          className="text-xs text-ui-fg-muted line-through decoration-1"
          data-testid="original-price"
        >
          {price.original_price}
        </Text>
      )}
      <Text
        className={clx(
          "text-[15px] font-bold",
          price.price_type === "sale" ? "text-store-clay" : "text-ui-fg-base"
        )}
        data-testid="price"
      >
        {price.calculated_price}
      </Text>
    </>
  )
}
