import { formatYear } from "@lib/util/date"
import { Link } from "@i18n/navigation"
import { getTranslations } from "next-intl/server"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { SITE_NAME } from "@lib/util/env"

import BrandMark from "@modules/layout/components/brand-mark"
import { StarOrnament } from "@modules/common/components/ornaments"

const infoLinks = [
  { key: "orders", href: "/account/orders" },
  { key: "shipping", href: "/shipping" },
  { key: "returns", href: "/returns" },
  { key: "privacy", href: "/privacy" },
  { key: "terms", href: "/terms" },
] as const

export default async function Footer() {
  const t = await getTranslations("Footer")
  const productCategories = await listCategories()
  const topLevelCategories = productCategories.filter(
    (category) => !category.parent_category_id
  )
  const { collections } = await listCollections()

  const linkClass =
    "txt-compact-medium text-ui-fg-subtle transition-colors hover:text-store-gold-light"

  return (
    <footer className="store-chrome store-footer w-full">
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 py-12 lg:flex-row lg:items-start lg:justify-between lg:py-16">
          <div className="flex max-w-xs flex-col gap-4">
            <Link href="/" className="inline-flex" aria-label={SITE_NAME}>
              <BrandMark textClassName="text-ui-fg-base" />
            </Link>
            <p className="txt-compact-medium leading-7 text-ui-fg-subtle">
              {t("tagline")}
            </p>
            <StarOrnament className="h-7 w-7 text-store-gold" />
          </div>

          <div className="grid grid-cols-1 gap-x-12 gap-y-8 xsmall:grid-cols-2 sm:grid-cols-3 md:gap-x-16">
            {topLevelCategories?.length > 0 && (
              <div className="flex flex-col gap-y-3">
                <span className="txt-medium-plus font-bold text-ui-fg-base">
                  {t("categoriesHeading")}
                </span>
                <ul className="flex flex-col gap-y-2">
                  {topLevelCategories.map((category) => (
                    <li key={category.id}>
                      <Link
                        href={`/categories/${category.handle}`}
                        className={linkClass}
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {collections?.length > 0 && (
              <div className="flex flex-col gap-y-3">
                <span className="txt-medium-plus font-bold text-ui-fg-base">
                  {t("collectionsHeading")}
                </span>
                <ul className="flex flex-col gap-y-2">
                  {collections.map((collection) => (
                    <li key={collection.id}>
                      <Link
                        href={`/collections/${collection.handle}`}
                        className={linkClass}
                      >
                        {collection.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-y-3">
              <span className="txt-medium-plus font-bold text-ui-fg-base">
                {t("linksHeading")}
              </span>
              <ul className="flex flex-col gap-y-2">
                {infoLinks.map(({ key, href }) => (
                  <li key={key}>
                    <Link href={href} className={linkClass}>
                      {t(key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-store-gold/20 w-full">
        <div className="content-container flex w-full items-center justify-between gap-4 pb-6 pt-4 text-ui-fg-muted">
          <span className="txt-medium">
            {t("copyright", {
              year: formatYear(),
              siteName: SITE_NAME,
            })}
          </span>
        </div>
      </div>
    </footer>
  )
}
