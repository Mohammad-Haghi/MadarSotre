import { getTranslations } from "next-intl/server"

import { Link } from "@i18n/navigation"
import { StarOrnament } from "@modules/common/components/ornaments"

const EmptyCartMessage = async () => {
  const t = await getTranslations("Cart")
  return (
    <div
      className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-[1.75rem] border border-store-gold/40 bg-[#fffdf7] px-6 py-14 text-center shadow-[0_24px_50px_-34px_rgba(7,62,54,0.35)] small:my-16 small:px-10"
      data-testid="empty-cart-message"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-store-emerald text-store-gold-light">
        <StarOrnament className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-2xl font-extrabold leading-[1.6] text-ui-fg-base">
        {t("emptyTitle")}
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-8 text-ui-fg-subtle">
        {t("emptyMessage")}
      </p>
      <Link
        href="/store"
        className="mt-7 inline-flex min-h-[3.25rem] items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-8 py-3.5 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft"
        data-testid="empty-cart-cta"
      >
        {t("exploreProducts")}
      </Link>
    </div>
  )
}

export default EmptyCartMessage
