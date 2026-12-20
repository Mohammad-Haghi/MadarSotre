import { getTranslations } from "next-intl/server"
import type { HttpTypes } from "@medusajs/types"

import CheckoutItemList from "@modules/checkout/components/checkout-item-list"
import PickupOrder from "@modules/checkout/components/pickup-order"
import { StarOrnament } from "@modules/common/components/ornaments"

export default async function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) return null
  const t = await getTranslations("CheckoutPage")

  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:pe-10 lg:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-3 text-2xl font-extrabold text-ui-fg-base small:text-3xl">
          <span
            aria-hidden="true"
            className="hidden h-8 w-1 rounded-full bg-gradient-to-b from-store-gold to-store-emerald-soft small:block"
          />
          {t("checkoutTitle")}
        </h1>
        <p className="flex items-center gap-2 text-sm text-ui-fg-subtle">
          <StarOrnament
            className="h-4 w-4 shrink-0 text-store-gold-deep"
            strokeWidth={2}
          />
          {t("secureNote")}
        </p>
      </div>
      <CheckoutItemList cart={cart} />
      <PickupOrder signedIn={Boolean(customer)} />
    </div>
  )
}
