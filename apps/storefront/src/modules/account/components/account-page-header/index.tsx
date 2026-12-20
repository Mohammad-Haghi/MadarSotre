import type React from "react"

type AccountPageHeaderProps = {
  heading: string
  description?: string
  children?: React.ReactNode
}

/** The same title block on every account page, so none of them drifts. */
const AccountPageHeader = ({
  heading,
  description,
  children,
}: AccountPageHeaderProps) => (
  <div className="mb-7 flex flex-col gap-2">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="flex items-center gap-3 text-2xl font-extrabold text-ui-fg-base">
        <span
          aria-hidden="true"
          className="hidden h-8 w-1 rounded-full bg-gradient-to-b from-store-gold to-store-emerald-soft small:block"
        />
        {heading}
      </h1>
      {children}
    </div>
    {description && (
      <p className="txt-medium text-ui-fg-subtle">{description}</p>
    )}
  </div>
)

export default AccountPageHeader
