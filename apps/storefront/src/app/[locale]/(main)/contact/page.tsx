import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"

import ContentPage, { type ContentSection } from "@modules/common/components/content-page"
import { buildAlternates } from "@lib/util/alternates"
import { pageTitle } from "@lib/util/page-title"
import { Link } from "@i18n/navigation"

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([
    getTranslations("Metadata.contact"),
    getLocale(),
  ])

  return {
    title: pageTitle(t("title")),
    description: t("description"),
    alternates: buildAlternates(locale, "/contact"),
  }
}

const quickLinks = [
  { key: "orders", href: "/account/orders" },
  { key: "customerService", href: "/customer-service" },
  { key: "terms", href: "/terms" },
] as const

export default async function ContactPage() {
  const [t, tc, tMeta] = await Promise.all([
    getTranslations("Metadata.contact"),
    getTranslations("ContentPages"),
    getTranslations("Metadata"),
  ])

  return (
    <ContentPage
      title={t("title")}
      description={t("description")}
      sections={tc.raw("contact.items") as ContentSection[]}
    >
      <nav className="grid grid-cols-1 gap-3 xsmall:grid-cols-3">
        {quickLinks.map(({ key, href }) => (
          <Link
            key={key}
            href={href}
            className="rounded-[1.2rem] border border-store-gold/40 bg-[#fbf5e8] px-5 py-4 text-center text-sm font-bold text-ui-fg-interactive transition-colors hover:border-store-gold hover:bg-[#f6eedb]"
          >
            {tMeta(`${key}.title`)}
          </Link>
        ))}
      </nav>
    </ContentPage>
  )
}
