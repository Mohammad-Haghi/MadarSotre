import type { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"

import ContentPage from "@modules/common/components/content-page"
import { StarOrnament } from "@modules/common/components/ornaments"
import { buildAlternates } from "@lib/util/alternates"
import { pageTitle } from "@lib/util/page-title"

type FaqEntry = {
  question: string
  answer: string
}

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([
    getTranslations("Metadata.customerService"),
    getLocale(),
  ])

  return {
    title: pageTitle(t("title")),
    description: t("description"),
    alternates: buildAlternates(locale, "/customer-service"),
  }
}

export default async function CustomerServicePage() {
  const [t, tc] = await Promise.all([
    getTranslations("Metadata.customerService"),
    getTranslations("ContentPages"),
  ])
  const faq = tc.raw("faq") as FaqEntry[]

  return (
    <ContentPage title={t("title")} description={t("description")}>
      <dl className="flex flex-col gap-4">
        {faq.map((entry) => (
          <div
            key={entry.question}
            className="rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] px-6 py-6 small:px-8"
          >
            <dt className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
              <StarOrnament
                className="h-5 w-5 shrink-0 text-store-gold-deep"
                strokeWidth={2}
              />
              {entry.question}
            </dt>
            <dd className="mt-3 ps-[1.875rem] text-[15px] leading-8 text-ui-fg-subtle">
              {entry.answer}
            </dd>
          </div>
        ))}
      </dl>
    </ContentPage>
  )
}
