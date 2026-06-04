import type { Locale } from "./i18n";

export function formatPrice(
  amount: number,
  symbol: string,
  locale: Locale
): string {
  const n = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
  return locale === "ar" ? `${n} ${symbol}` : `${symbol}${n}`;
}

export function localized<T extends Record<string, unknown>>(
  obj: T,
  base: string,
  locale: Locale
): string {
  return (obj[`${base}_${locale}`] as string) || (obj[`${base}_ar`] as string) || "";
}
