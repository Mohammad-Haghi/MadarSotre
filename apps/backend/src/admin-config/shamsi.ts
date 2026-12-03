/** You format dashboard dates without changing the Date or its stored value. */
export function formatShamsi(
  value: Date | string | number,
  pattern = "PP",
  _options?: unknown
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const hasDate = /[yYMdDEP]/.test(pattern);
  const hasTime = /[HhKkmsap]/.test(pattern);
  const options: Intl.DateTimeFormatOptions = { calendar: "persian" };
  if (hasDate) {
    options.year = "numeric";
    options.month = /MMM|P/.test(pattern) ? "long" : "2-digit";
    options.day = "numeric";
    if (/EEEE|PPPP/.test(pattern)) options.weekday = "long";
  }
  if (hasTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
    options.hour12 = false;
    if (/s/.test(pattern)) options.second = "2-digit";
  }
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", options).format(date);
}
