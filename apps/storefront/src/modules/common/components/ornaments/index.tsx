import type { CSSProperties } from "react"
import { clx } from "@medusajs/ui"

/**
 * Eight-pointed star (Rub el Hizb) drawn from two overlapping squares. The
 * storefront uses it as the recurring ornament of the emerald and gold theme.
 */
export const StarOrnament = ({
  className,
  strokeWidth = 1.4,
  style,
}: {
  className?: string
  strokeWidth?: number
  style?: CSSProperties
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    fill="none"
    className={clx("h-8 w-8", className)}
    style={style}
  >
    <rect
      x="13"
      y="13"
      width="22"
      height="22"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    />
    <rect
      x="13"
      y="13"
      width="22"
      height="22"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      transform="rotate(45 24 24)"
    />
    <circle cx="24" cy="24" r="2.4" fill="currentColor" />
  </svg>
)

/**
 * A thin gold rule with a small diamond in the middle. Used under headings
 * and inside the arch panel.
 */
export const DiamondDivider = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={clx("flex items-center justify-center gap-2", className)}
  >
    <span className="h-px w-12 bg-gradient-to-l from-transparent to-current opacity-70 small:w-16" />
    <span className="size-1.5 rotate-45 bg-current opacity-90" />
    <span className="h-px w-12 bg-gradient-to-r from-transparent to-current opacity-70 small:w-16" />
  </span>
)
