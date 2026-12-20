import { getTranslations } from "next-intl/server"
import { Link } from "@i18n/navigation"

import { SITE_NAME } from "@lib/util/env"
import { User } from "@medusajs/icons"
import BrandMark from "@modules/layout/components/brand-mark"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

const links = [
  { key: "home", href: "/" },
  { key: "store", href: "/store" },
  { key: "newArrivals", href: "/collections/new" },
] as const

export default async function Nav() {
  const t = await getTranslations("Nav")

  return (
    <div className="relative inset-x-0 top-0 z-[60] lg:sticky">
      <header className="store-chrome relative h-[72px] border-b border-store-gold/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-store-gold/70 to-transparent"
        />
        <nav className="content-container flex h-full w-full items-center justify-between gap-4">
          <div className="flex items-center gap-1 lg:gap-3">
            <div className="flex h-full items-center lg:hidden">
              <SideMenu />
            </div>
            <Link
              href="/"
              aria-label={SITE_NAME}
              className="flex items-center"
              data-testid="nav-store-link"
            >
              <BrandMark textClassName="text-ui-fg-base" />
            </Link>
          </div>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {links.map(({ key, href }) => (
              <li key={key}>
                <Link
                  href={href}
                  className="inline-flex items-center rounded-full px-4 py-2 text-[13.5px] font-medium text-ui-fg-subtle transition-colors hover:bg-white/5 hover:text-ui-fg-base"
                >
                  {t(`links.${key}`)}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-0.5 text-ui-fg-subtle">
            <div className="hidden h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-white/5 hover:text-ui-fg-base lg:flex">
              <Search className="text-ui-fg-subtle transition-colors hover:text-ui-fg-base" />
            </div>
            <Link
              className="hidden h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-white/5 hover:text-ui-fg-base lg:flex"
              href="/account"
              aria-label={t("account")}
              data-testid="nav-account-link"
            >
              <User />
            </Link>
            <div className="flex h-10 items-center">
              <CartButton />
            </div>
          </div>
        </nav>
      </header>
    </div>
  )
}
