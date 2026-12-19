import { completeCartWorkflow } from "@medusajs/medusa/core-flows";
import { invalid, pickupLocations } from "../order-payments/shared";

// Validate the standard completion endpoint too. Customers can edit cart metadata.
completeCartWorkflow.hooks.validate(({ cart }) => {
  const metadata = cart.metadata;
  if (
    !cart.customer_id ||
    !pickupLocations.includes(
      metadata?.pickup_location as (typeof pickupLocations)[number]
    )
  )
    invalid("برای ثبت سفارش وارد حساب شوید و محل دریافت را انتخاب کنید.");
  if (
    metadata?.bank_payment_status !== "awaiting_payment" ||
    metadata?.receipt_file_id ||
    metadata?.tracking_code ||
    metadata?.receipt_approved_by ||
    metadata?.receipt_approved_at ||
    metadata?.receipt_submitted_at
  )
    invalid("وضعیت پرداخت سبد خرید معتبر نیست.");
  if (
    cart.payment_collection?.payment_sessions?.some(
      (session) => session.provider_id !== "pp_system_default"
    )
  )
    invalid("برای این سفارش از پرداخت بانکی استفاده کنید.");
});
