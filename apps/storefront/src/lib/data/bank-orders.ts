"use server"
import { sdk } from "@lib/config"
import { getAuthHeaders, getCartId, getCacheTag, removeCartId } from "./cookies"
import { revalidateTag } from "next/cache"
import { redirect } from "next/navigation"
import { getLocale } from "./locale-actions"
import { getTranslations } from "next-intl/server"

export async function finalizePickupOrder(
  _state: string | null,
  form: FormData
) {
  const t = await getTranslations("BankOrders")
  let orderId: string
  try {
    const cartId = await getCartId()
    if (!cartId) return t("error")
    const result = await sdk.client.fetch<{ order: { id: string } }>(
      "/store/pickup-orders",
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: { cart_id: cartId, pickup_location: form.get("pickup_location") },
      }
    )
    orderId = result.order.id
    revalidateTag(await getCacheTag("carts"))
    revalidateTag(await getCacheTag("orders"))
    await removeCartId()
  } catch {
    return t("error")
  }
  redirect(`/${(await getLocale()) || "fa"}/account/orders/details/${orderId}`)
}

export async function submitBankReceipt(
  orderId: string,
  _state: string | null,
  form: FormData
) {
  const t = await getTranslations("BankOrders")
  const file = form.get("receipt")
  const tracking = String(form.get("tracking_code") || "").trim()
  if (
    !(file instanceof File) ||
    !file.size ||
    file.size > 5 * 1024 * 1024 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    !tracking ||
    tracking.length > 100
  )
    return t("invalidReceipt")
  try {
    const image = `data:${file.type};base64,${Buffer.from(
      await file.arrayBuffer()
    ).toString("base64")}`
    await sdk.client.fetch(`/store/order-payments/${orderId}`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { image, tracking_code: tracking },
    })
    revalidateTag(await getCacheTag("orders"))
  } catch {
    return t("error")
  }
  return null
}
