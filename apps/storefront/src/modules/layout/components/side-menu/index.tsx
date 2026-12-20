"use client"

import { formatYear } from "@lib/util/date"
import { Popover, PopoverPanel, Transition, PopoverButton } from "@headlessui/react"
import useScrollLock from "@lib/hooks/use-scroll-lock"
import { SITE_NAME } from "@lib/util/env"
import { BarsThree, XMark } from "@medusajs/icons"
import { Link } from "@i18n/navigation"
import { Text } from "@medusajs/ui"
import { useTranslations } from "next-intl"
import { Fragment } from "react"

const ScrollLock = ({ enabled }: { enabled: boolean }) => {
  useScrollLock(enabled)
  return null
}

const sideMenuItems = [
  { key: "home" as const, href: "/" },
  { key: "store" as const, href: "/store" },
  { key: "newArrivals" as const, href: "/collections/new" },
  { key: "account" as const, href: "/account" },
  { key: "cart" as const, href: "/cart" },
]

const SideMenu = () => {
  const t = useTranslations()

  return (
    <div className="h-full">
      <div className="flex items-center h-full">
        <Popover className="h-full flex">
          {({ open, close }) => (
            <>
              <ScrollLock enabled={open} />
              <div className="relative flex h-full">
                <PopoverButton
                  aria-label={t("SideMenu.menuButton")}
                  data-testid="nav-menu-button"
                  className="relative h-full flex gap-1 items-center transition-all ease-out duration-200 focus:outline-none text-ui-fg-subtle hover:text-ui-fg-base txt-compact-xsmall"
                >
                  <BarsThree />
                </PopoverButton>
              </div>

              {open && (
                <div
                  className="fixed inset-0 z-[50] bg-black/50 pointer-events-auto"
                  onClick={close}
                  data-testid="side-menu-backdrop"
                />
              )}

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 -translate-x-4"
                enterTo="opacity-100 translate-x-0"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100 translate-x-0"
                leaveTo="opacity-0 -translate-x-4"
              >
                <PopoverPanel className="store-chrome fixed inset-y-0 start-0 z-[51] flex w-[85%] max-w-sm flex-col border-e border-store-gold/40 bg-store-emerald shadow-2xl">
                  <div
                    data-testid="nav-menu-popup"
                    className="relative flex h-full flex-col justify-between overflow-hidden p-6"
                  >
                    <div
                      aria-hidden="true"
                      className="store-hero-pattern pointer-events-none absolute inset-0 opacity-[0.07]"
                    />
                    <div className="relative">
                      <div className="flex justify-end" id="xmark">
                        <button
                          data-testid="close-menu-button"
                          aria-label={t("Common.close")}
                          onClick={close}
                          className="flex h-10 w-10 items-center justify-center rounded-full text-ui-fg-subtle transition-colors hover:bg-white/5 hover:text-ui-fg-base"
                        >
                          <XMark />
                        </button>
                      </div>
                      <p className="mt-6 text-sm font-semibold text-store-gold-light">
                        {SITE_NAME}
                      </p>
                      <ul className="mt-5 flex flex-col items-start gap-1">
                        {sideMenuItems.map(({ key, href }) => (
                          <li key={key} className="w-full">
                            <Link
                              href={href}
                              className="block rounded-2xl px-4 py-3 text-2xl leading-10 text-ui-fg-base transition-colors hover:bg-white/5 hover:text-store-gold-light"
                              onClick={close}
                              data-testid={`${key}-link`}
                            >
                              {t(`SideMenu.items.${key}`)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="relative flex flex-col gap-y-6">
                      <Text className="flex justify-between txt-compact-small text-ui-fg-subtle">
                        {t("SideMenu.copyright", {
                          year: formatYear(),
                          siteName: SITE_NAME,
                        })}
                      </Text>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu
