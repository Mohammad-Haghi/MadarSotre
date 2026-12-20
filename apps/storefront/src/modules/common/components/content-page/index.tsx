import type React from "react"
import {
  DiamondDivider,
  StarOrnament,
} from "@modules/common/components/ornaments"

export type ContentSection = {
  heading: string
  body: string
}

type ContentPageProps = {
  title: string
  description: string
  sections?: ContentSection[]
  children?: React.ReactNode
}

/**
 * Shared shell for the static content pages linked from checkout, the footer
 * and the account area. A short emerald header carries the title and the page
 * body sits on ivory cards so every page shares the storefront theme.
 */
const ContentPage = ({
  title,
  description,
  sections = [],
  children,
}: ContentPageProps) => {
  return (
    <div className="pb-16 small:pb-24">
      <section className="relative isolate overflow-hidden bg-store-emerald text-store-ivory">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(110%_90%_at_85%_0%,#1b6b58_0%,transparent_60%),linear-gradient(180deg,#073e36_0%,#06372f_100%)]"
        />
        <div
          aria-hidden="true"
          className="store-hero-pattern absolute inset-0 opacity-[0.1]"
        />
        <div className="content-container relative py-12 text-center small:py-16">
          <StarOrnament className="mx-auto h-8 w-8 text-store-gold-light" />
          <h1 className="mt-4 text-2xl font-extrabold leading-[1.6] text-store-ivory small:text-4xl small:leading-[1.5]">
            {title}
          </h1>
          <DiamondDivider className="mx-auto my-4 text-store-gold" />
          <p className="mx-auto max-w-2xl text-[15px] leading-8 text-[#dbe8e1]">
            {description}
          </p>
        </div>
      </section>

      <div className="content-container mx-auto mt-10 flex max-w-3xl flex-col gap-4">
        {sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] px-6 py-6 small:px-8"
          >
            <h2 className="flex items-center gap-2.5 text-lg font-bold text-ui-fg-base">
              <StarOrnament
                className="h-5 w-5 shrink-0 text-store-gold-deep"
                strokeWidth={2}
              />
              {section.heading}
            </h2>
            <p className="mt-3 text-[15px] leading-8 text-ui-fg-subtle">
              {section.body}
            </p>
          </section>
        ))}
        {children}
      </div>
    </div>
  )
}

export default ContentPage
