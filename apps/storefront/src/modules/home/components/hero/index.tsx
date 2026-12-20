import { getTranslations } from "next-intl/server"
import { Link } from "@i18n/navigation"
import {
  DiamondDivider,
  StarOrnament,
} from "@modules/common/components/ornaments"

const Arrow = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
  >
    <path
      d="M19 12H5m0 0 6-6m-6 6 6 6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/**
 * Centred hero. A fine gold arch frames the dedication, so the mihrab motif
 * carries the whole composition instead of sitting beside the copy. Rendered
 * without any data fetching, so the headline paints first.
 */
const Hero = async () => {
  const t = await getTranslations("Hero")

  return (
    <section className="relative isolate overflow-hidden bg-store-emerald text-store-ivory">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(85%_70%_at_50%_0%,#1d6f5a_0%,transparent_62%),linear-gradient(180deg,#073e36_0%,#052f28_100%)]"
      />
      <div
        aria-hidden="true"
        className="store-hero-pattern absolute inset-0 opacity-[0.07]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-store-gold to-transparent"
      />

      <div className="content-container relative py-16 small:py-24">
        <div className="relative mx-auto max-w-3xl px-1 text-center small:px-12">
          {/* Double-line arch drawn behind the copy. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 600"
            preserveAspectRatio="none"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full text-store-gold"
          >
            <path
              d="M28 600 V250 C28 136 240 70 400 20 C560 70 772 136 772 250 V600"
              stroke="currentColor"
              strokeOpacity="0.6"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M52 600 V256 C52 152 256 92 400 44 C544 92 748 152 748 256 V600"
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="relative">
            <StarOrnament className="mx-auto h-9 w-9 text-store-gold-light small:h-10 small:w-10" />
            <p className="mt-5 flex items-center justify-center gap-3 text-[13px] font-medium text-store-gold-light small:text-sm">
              <span aria-hidden="true" className="h-px w-7 bg-store-gold/70 small:w-10" />
              {t("eyebrow")}
              <span aria-hidden="true" className="h-px w-7 bg-store-gold/70 small:w-10" />
            </p>

            <h1 className="mt-6 text-[2.3rem] font-extrabold leading-[1.5] tracking-tight small:text-[3.9rem] small:leading-[1.42]">
              <span className="block text-store-ivory">{t("titleLead")}</span>
              <span className="store-gold-text block">{t("titleName")}</span>
            </h1>

            <DiamondDivider className="mx-auto my-6 text-store-gold" />

            <p className="text-base font-semibold text-store-gold-light small:text-lg">
              {t("dedication")}
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-8 text-[#dbe8e1] small:text-base small:leading-9">
              {t("subtitle")}
            </p>

            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 xsmall:flex-row xsmall:items-center">
              <Link
                href="/store"
                className="group inline-flex min-h-[3.25rem] items-center justify-center gap-3 rounded-full bg-gradient-to-l from-store-gold to-store-gold-soft px-8 py-3.5 text-[15px] font-bold text-[#0b3b33] shadow-[0_14px_34px_-14px_rgba(216,184,117,0.75)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold-soft"
              >
                {t("shopLink")}
                <Arrow />
              </Link>
              <Link
                href="/collections/new"
                className="group inline-flex min-h-[3.25rem] items-center justify-center gap-3 rounded-full border border-store-gold/45 px-8 py-3.5 text-[15px] font-semibold text-store-gold-soft transition hover:border-store-gold hover:bg-store-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-gold"
              >
                {t("newLink")}
                <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-store-gold/20 bg-[#042a23]/55">
        <p className="content-container flex items-center justify-center gap-3 py-4 text-center text-[13px] font-medium text-store-gold-light small:text-sm">
          <StarOrnament
            className="hidden h-4 w-4 shrink-0 text-store-gold xsmall:block"
            strokeWidth={2}
          />
          {t("closing")}
        </p>
      </div>
    </section>
  )
}

export default Hero
