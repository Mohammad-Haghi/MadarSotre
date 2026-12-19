import type { HttpTypes } from "@medusajs/types"
import DiscountCode from "@modules/checkout/components/discount-code"
import CheckoutTotals from "@modules/checkout/components/checkout-totals"
export default function CheckoutSummary({
  cart,
}: {
  cart: HttpTypes.StoreCart
}) {
  return (
    <div className="flex flex-col gap-8 bg-neutral-100 px-4 py-4 lg:ps-10 lg:py-10">
      <CheckoutTotals cart={cart} />
      <DiscountCode cart={cart} />
    </div>
  )
}
