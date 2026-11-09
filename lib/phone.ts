const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (char) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(char);
    if (persianIndex >= 0) return String(persianIndex);
    const arabicIndex = ARABIC_DIGITS.indexOf(char);
    return arabicIndex >= 0 ? String(arabicIndex) : char;
  });
}

/** Accepts 09123456789, 9123456789, +989123456789 and returns a canonical mobile. */
export function normalizeMobile(value: string): string | null {
  let digits = normalizeDigits(value).replace(/[^\d+]/g, "");

  if (digits.startsWith("+98")) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith("0098")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("98") && digits.length === 12) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith("9") && digits.length === 10) digits = `0${digits}`;

  return /^09\d{9}$/.test(digits) ? digits : null;
}

const PERSIAN_DIGITS_FOR_DISPLAY = "۰۱۲۳۴۵۶۷۸۹";

/** Converts a canonical mobile back to Persian digits for display. */
export function formatMobileForDisplay(value: string): string {
  return value.replace(/\d/g, (digit) => PERSIAN_DIGITS_FOR_DISPLAY[Number(digit)]);
}
