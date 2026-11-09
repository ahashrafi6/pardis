const longDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Tehran",
});

const shortDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Tehran",
});

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

/** e.g. ۲۵ مهر ۱۴۰۵ */
export function formatPostDate(date: Date): string {
  return longDateFormatter.format(date);
}

/** e.g. ۱۴۰۵/۰۷/۲۵ */
export function formatShortDate(date: Date): string {
  return shortDateFormatter.format(date);
}

export function formatReadingTime(minutes: number): string {
  return `${toPersianDigits(Math.max(1, Math.round(minutes)))} دقیقه مطالعه`;
}
