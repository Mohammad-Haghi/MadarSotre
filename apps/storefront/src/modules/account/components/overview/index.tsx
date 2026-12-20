import { getTranslations } from "next-intl/server"

import OrderCard from "@modules/account/components/order-card"
import type { HttpTypes } from "@medusajs/types"
import { Link } from "@i18n/navigation"
import { StarOrnament } from "@modules/common/components/ornaments"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

/** How many of the customer's latest orders the dashboard previews. */
const RECENT_LIMIT = 5

const Overview = async ({ customer, orders }: OverviewProps) => {
  const t = await getTranslations("AccountOverview")

  const quickLinks = [
    { key: "viewOrders" as const, href: "/account/orders" },
    { key: "editProfile" as const, href: "/account/profile" },
    { key: "manageAddresses" as const, href: "/account/addresses" },
  ]

  return (
    <div className="w-full" data-testid="overview-page-wrapper">
      <div className="mb-8 flex flex-col gap-2">
        <h1
          className="flex items-center gap-3 text-2xl font-extrabold text-ui-fg-base"
          data-testid="welcome-message"
          data-value={customer?.first_name}
        >
          <span
            aria-hidden="true"
            className="hidden h-8 w-1 rounded-full bg-gradient-to-b from-store-gold to-store-emerald-soft small:block"
          />
          {t("hello", { name: customer?.first_name ?? "" })}
        </h1>
        <p className="txt-medium text-ui-fg-subtle">
          {t("signedInAs")}{" "}
          <span
            className="text-ui-fg-base"
            data-testid="customer-email"
            data-value={customer?.email}
          >
            {customer?.email}
          </span>
        </p>
      </div>

      <div className="flex flex-col gap-y-8">
        <section className="grid gap-4 xsmall:grid-cols-2">
          <Link
            href="/account/profile"
            className="flex items-center justify-between gap-4 rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] p-5 transition-colors hover:border-store-gold"
          >
            <Stat
              label={t("profile")}
              value={`${getProfileCompletion(customer)}%`}
              caption={t("completed")}
              data-testid="customer-profile-completion"
              data-value={getProfileCompletion(customer)}
            />
            <StarOrnament className="h-7 w-7 shrink-0 text-store-gold" />
          </Link>
          <Link
            href="/account/addresses"
            className="flex items-center justify-between gap-4 rounded-[1.35rem] border border-store-gold/40 bg-[#fffdf7] p-5 transition-colors hover:border-store-gold"
          >
            <Stat
              label={t("addresses")}
              value={String(customer?.addresses?.length || 0)}
              caption={t("saved")}
              data-testid="addresses-count"
              data-value={customer?.addresses?.length || 0}
            />
            <StarOrnament className="h-7 w-7 shrink-0 text-store-gold" />
          </Link>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold text-ui-fg-subtle">
            {t("quickActions")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map(({ key, href }) => (
              <Link
                key={key}
                href={href}
                className="inline-flex items-center rounded-full border border-store-gold/60 bg-[#fbf5e8] px-4 py-2 text-[13px] font-semibold text-ui-fg-interactive transition-colors hover:border-store-gold hover:bg-[#f4ebd6]"
              >
                {t(key)}
              </Link>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-y-4">
          <h2 className="text-lg font-bold text-ui-fg-base">
            {t("recentOrders")}
          </h2>
          <div
            className="flex w-full flex-col gap-y-4"
            data-testid="orders-wrapper"
          >
            {orders && orders.length > 0 ? (
              orders
                .slice(0, RECENT_LIMIT)
                .map((order) => <OrderCard key={order.id} order={order} />)
            ) : (
              <p
                className="rounded-[1.35rem] border border-dashed border-store-gold/50 bg-[#fbf5e8] px-5 py-6 text-center txt-medium text-ui-fg-subtle"
                data-testid="no-orders-message"
              >
                {t("noRecentOrders")}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

const Stat = ({
  label,
  value,
  caption,
  ...props
}: {
  label: string
  value: string
  caption: string
  "data-testid"?: string
  "data-value"?: string | number
}) => (
  <div className="flex flex-col gap-1.5">
    <h2 className="text-sm font-semibold text-ui-fg-subtle">{label}</h2>
    <div className="flex items-baseline gap-x-2">
      <span className="text-2xl font-extrabold leading-none text-store-emerald" {...props}>
        {value}
      </span>
      <span className="txt-small text-ui-fg-muted">{caption}</span>
    </div>
  </div>
)

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return Math.round((count / 4) * 100)
}

export default Overview
