"use client"
import { useActionState } from "react"
import { useTranslations } from "next-intl"
import { finalizePickupOrder } from "@lib/data/bank-orders"
import { Link } from "@i18n/navigation"
export default function PickupOrder({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("BankOrders")
  const [error, action, pending] = useActionState(finalizePickupOrder, null)
  if (!signedIn)
    return (
      <Link href="/account" className="underline">
        {t("login")}
      </Link>
    )
  return (
    <form action={action} className="flex flex-col gap-4">
      <fieldset disabled={pending} className="flex flex-col gap-3">
        <legend className="mb-3 font-semibold">{t("pickup")}</legend>
        {["golestan", "sayami"].map((location) => (
          <label
            key={location}
            className="flex items-center gap-2 rounded border p-4"
          >
            <input
              type="radio"
              name="pickup_location"
              value={t(location)}
              required
            />
            {t(location)}
          </label>
        ))}
      </fieldset>
      <p>{t("laterPayment")}</p>
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-ui-button-inverted px-6 py-3 text-ui-fg-on-inverted disabled:opacity-50"
      >
        {pending ? t("saving") : t("finalize")}
      </button>
      {error && (
        <p role="alert" className="text-ui-fg-error">
          {error}
        </p>
      )}
    </form>
  )
}
