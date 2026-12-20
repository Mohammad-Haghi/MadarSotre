import { SITE_NAME } from "@lib/util/env"
import { clx } from "@medusajs/ui"

/**
 * Store emblem and wordmark. The emblem is a gold tile with the eight-pointed
 * star, so it reads on both the emerald chrome and the ivory page.
 */
const BrandMark = ({
  className,
  emblemClassName,
  textClassName,
  hideName,
}: {
  className?: string
  emblemClassName?: string
  textClassName?: string
  hideName?: boolean
}) => (
  <span className={clx("inline-flex items-center gap-2.5", className)}>
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      className={clx("h-9 w-9 shrink-0", emblemClassName)}
    >
      <rect width="40" height="40" rx="12" fill="#e7c583" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="11.25"
        fill="none"
        stroke="#073e36"
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <g transform="translate(20 20)" fill="none" stroke="#073e36" strokeWidth="1.7">
        <rect x="-8.5" y="-8.5" width="17" height="17" />
        <rect x="-8.5" y="-8.5" width="17" height="17" transform="rotate(45)" />
        <circle r="2.3" fill="#073e36" stroke="none" />
      </g>
    </svg>
    {!hideName && (
      <span
        className={clx(
          "text-[15px] font-extrabold leading-none tracking-tight",
          textClassName
        )}
      >
        {SITE_NAME}
      </span>
    )}
  </span>
)

export default BrandMark
