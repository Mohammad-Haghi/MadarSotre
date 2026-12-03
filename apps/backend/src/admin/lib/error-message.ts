export function getAdminErrorMessage(error: unknown, login = false): string {
  const details = error && typeof error === "object" ? error : {};
  const status = "status" in details ? Number(details.status) : undefined;
  const message =
    typeof error === "string"
      ? error
      : "message" in details && typeof details.message === "string"
        ? details.message
        : "";

  if (
    status === 401 ||
    /unauthorized|unauthenticated|invalid credentials|invalid email or password/i.test(
      message,
    )
  ) {
    return login
      ? "ایمیل یا گذرواژه نادرست است."
      : "نشست شما پایان یافته است. دوباره وارد شوید.";
  }
  if (
    status === 403 ||
    /forbidden|permission denied|not allowed|access denied/i.test(message)
  ) {
    return "شما اجازه انجام این کار را ندارید. با مدیر فروشگاه تماس بگیرید.";
  }
  if (
    /network|failed to fetch|fetch failed|load failed|timeout/i.test(message)
  ) {
    return "ارتباط با سرور برقرار نشد. اینترنت را بررسی کنید و دوباره تلاش کنید.";
  }
  if (status && status >= 500)
    return "سرور پاسخ مناسبی نداد. کمی بعد دوباره تلاش کنید.";
  if (
    /[\u0600-\u06ff]/.test(message) &&
    message.length <= 300 &&
    !message.includes("\n")
  )
    return message;
  if (status === 404)
    return "اطلاعات موردنظر پیدا نشد. صفحه را تازه‌سازی کنید.";
  if (status === 409)
    return "اطلاعات تغییر کرده یا تکراری است. دوباره بررسی کنید.";
  if (status === 413)
    return "حجم فایل بیش از حد مجاز است. فایل کوچک‌تری انتخاب کنید.";
  if (status === 429)
    return "درخواست‌های زیادی ارسال شده است. کمی صبر کنید و دوباره تلاش کنید.";
  if (status === 400 || status === 422)
    return "اطلاعات واردشده معتبر نیست. آن‌ها را بررسی کنید.";
  return "انجام این کار ممکن نشد. دوباره تلاش کنید.";
}
