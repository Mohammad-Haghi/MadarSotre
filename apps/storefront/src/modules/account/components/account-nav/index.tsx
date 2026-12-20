"use client"

import { ArrowRightOnRectangle } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import { usePathname } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"

import { signout } from "@lib/data/customer"
import { Link } from "@i18n/navigation"
import ChevronDown from "@modules/common/icons/chevron-down"
import MapPin from "@modules/common/icons/map-pin"
import Package from "@modules/common/icons/package"
import User from "@modules/common/icons/user"
import { StarOrnament } from "@modules/common/components/ornaments"

const OverviewIcon = ({ size = 18 }: { size?: number }) => (
  <StarOrnament
    className="shrink-0"
    style={{ width: size, height: size }}
    strokeWidth={2}
  />
)

const menu = [
  { key: "overview" as const, href: "/account", icon: OverviewIcon },
  { key: "orders" as const, href: "/account/orders", icon: Package },
  { key: "addresses" as const, href: "/account/addresses", icon: MapPin },
  { key: "profile" as const, href: "/account/profile", icon: User },
]

const AccountNav = () => {
  const t = useTranslations("AccountNav")
  const route = usePathname()
  const locale = useLocale()

  const handleLogout = async () => {
    await signout()
  }

  const isActive = (href: string) => route === `/${locale}${href}`

  return (
    <div>
      <div className="small:hidden" data-testid="mobile-account-nav">
        {route !== `/${locale}/account` ? (
          <Link
            href="/account"
            className="flex items-center gap-x-2 py-2 text-small-regular text-ui-fg-subtle hover:text-ui-fg-base"
            data-testid="account-main-link"
          >
            <ChevronDown className="transform rotate-90 rtl:-rotate-90" />
            <span>{t("account")}</span>
          </Link>
        ) : (
          <ul className="flex flex-col divide-y divide-ui-border-base overflow-hidden rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] px-4">
            {menu
              .filter((item) => item.key !== "overview")
              .map(({ key, href, icon: Icon }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className="flex items-center justify-between py-4 text-[15px] font-medium text-ui-fg-base"
                    data-testid={`${key}-link`}
                  >
                    <span className="flex items-center gap-x-2.5">
                      <Icon size={20} />
                      <span>{t(key)}</span>
                    </span>
                    <ChevronDown className="transform -rotate-90 rtl:rotate-90" />
                  </Link>
                </li>
              ))}
            <li>
              <button
                type="button"
                className="flex w-full items-center justify-between py-4 text-[15px] font-medium text-store-clay"
                onClick={handleLogout}
                data-testid="logout-button"
              >
                <span className="flex items-center gap-x-2.5">
                  <ArrowRightOnRectangle className="rtl:-scale-x-100" />
                  <span>{t("logOut")}</span>
                </span>
                <ChevronDown className="transform -rotate-90 rtl:rotate-90" />
              </button>
            </li>
          </ul>
        )}
      </div>

      <div className="hidden small:block" data-testid="account-nav">
        <div className="sticky top-24 rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] p-3">
          <h3 className="px-3 pb-2 pt-1 text-sm font-bold text-ui-fg-base">
            {t("account")}
          </h3>
          <ul className="flex flex-col gap-1">
            {menu.map(({ key, href, icon: Icon }) => (
              <li key={key}>
                <Link
                  href={href}
                  className={clx(
                    "flex items-center gap-x-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(href)
                      ? "bg-store-emerald text-store-ivory"
                      : "text-ui-fg-subtle hover:bg-[#f1e8d4] hover:text-ui-fg-base"
                  )}
                  data-testid={`${key}-link`}
                >
                  <Icon size={18} />
                  <span>{t(key)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="my-2 h-px bg-ui-border-base" />
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-x-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-store-clay transition-colors hover:bg-store-clay/10"
            data-testid="logout-button"
          >
            <ArrowRightOnRectangle className="rtl:-scale-x-100" />
            <span>{t("logOut")}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default AccountNav
