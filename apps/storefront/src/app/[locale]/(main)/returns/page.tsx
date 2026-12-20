import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"

import ContentPage, { type ContentSection } from "@modules/common/components/content-page"
import { buildAlternates } from "@lib/util/alternates"
import { pageTitle } from "@lib/util/page-title"

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([
    getTranslations("Metadata.returns"),
    getLocale(),
  ])

  return {
    title: pageTitle(t("title")),
    description: t("description"),
    alternates: buildAlternates(locale, "/returns"),
  }
}

export default async function ReturnsPage() {
  const [t, tc] = await Promise.all([
    getTranslations("Metadata.returns"),
    getTranslations("ContentPages"),
  ])

  return (
    <ContentPage
      title={t("title")}
      description={t("description")}
      sections={tc.raw("returns.items") as ContentSection[]}
    />
  )
}
