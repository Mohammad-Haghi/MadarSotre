import type { HttpTypes } from "@medusajs/types"
import CheckoutItemList from "@modules/checkout/components/checkout-item-list"
import PickupOrder from "@modules/checkout/components/pickup-order"
export default function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) return null
  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:pe-10 lg:py-10">
      <CheckoutItemList cart={cart} />
      <PickupOrder signedIn={Boolean(customer)} />
    </div>
  )
}
