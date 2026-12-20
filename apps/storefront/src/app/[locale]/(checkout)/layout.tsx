import { formatYear } from "@lib/util/date"
import { retrieveCustomer } from "@lib/data/customer"
import { SITE_NAME } from "@lib/util/env"
import { ArrowLeft, UserMini } from "@medusajs/icons"
import { Link } from "@i18n/navigation"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import BrandMark from "@modules/layout/components/brand-mark"
import { NOINDEX } from "@lib/util/robots"

export const metadata: Metadata = {
  robots: NOINDEX,
}

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [customer, t] = await Promise.all([
    retrieveCustomer(),
    getTranslations("CheckoutPage"),
  ])

  return (
    <div className="min-h-screen bg-ui-bg-base flex flex-col">
      <header className="store-chrome sticky top-0 z-40 border-b border-store-gold/35">
        <div className="content-container flex h-16 items-center">
          <div className="flex flex-1 items-center">
            <Link
              href="/cart"
              className="flex items-center gap-x-2 txt-compact-medium-plus text-ui-fg-subtle transition-colors hover:text-ui-fg-base"
              data-testid="back-to-cart-link"
            >
              <ArrowLeft className="rtl:rotate-180" />
              <span className="hidden sm:inline">{t("backToCart")}</span>
              <span className="whitespace-nowrap font-semibold sm:hidden">
                {SITE_NAME}
              </span>
            </Link>
          </div>

          <Link
            href="/"
            className="hidden shrink-0 sm:block"
            aria-label={SITE_NAME}
            data-testid="store-link"
          >
            <BrandMark textClassName="text-ui-fg-base" />
          </Link>

          <div className="flex flex-1 items-center justify-end">
            {customer ? (
              <div className="flex items-center gap-x-1.5 txt-compact-medium text-ui-fg-subtle">
                <UserMini />
                <span className="hidden max-w-[180px] truncate text-xs md:block">
                  {customer.email}
                </span>
              </div>
            ) : (
              <Link
                href="/account"
                className="txt-compact-medium text-ui-fg-base transition-colors hover:text-store-gold-light"
              >
                {t("signIn")}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1" data-testid="checkout-container">
        {children}
      </main>

      <footer className="border-t border-store-gold/25 bg-[#fbf5e8]">
        <div className="content-container flex flex-col items-center gap-3 py-5 text-center small:flex-row small:justify-between small:text-start">
          <span className="flex items-center gap-4 text-sm text-ui-fg-subtle">
            <Link
              href="/shipping"
              className="transition-colors hover:text-ui-fg-base"
            >
              {t("shippingLink")}
            </Link>
            <Link
              href="/returns"
              className="transition-colors hover:text-ui-fg-base"
            >
              {t("returnsLink")}
            </Link>
          </span>
          <span className="text-xs text-ui-fg-muted">
            {t("copyright", {
              year: formatYear(),
              siteName: SITE_NAME,
            })}
          </span>
        </div>
      </footer>
    </div>
  )
}
