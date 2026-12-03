type FormatDateParams = {
  date: string | number | Date
  locale?: string
  dateStyle?: Intl.DateTimeFormatOptions["dateStyle"]
}

export const formatYear = (date: Date = new Date()) =>
  new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
  }).format(date)

/** You display Shamsi dates while keeping the original timestamp unchanged. */
export const formatDate = ({
  date,
  locale = "fa-IR",
  dateStyle = "long",
}: FormatDateParams) => {
  return new Intl.DateTimeFormat(locale, {
    calendar: "persian",
    dateStyle,
  }).format(new Date(date))
}

export const formatDateTime = ({
  date,
  locale = "fa-IR",
}: Omit<FormatDateParams, "dateStyle">) => {
  return new Intl.DateTimeFormat(locale, {
    calendar: "persian",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date))
}
