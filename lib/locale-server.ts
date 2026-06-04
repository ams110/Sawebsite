import { cookies } from "next/headers";
import { defaultLocale, type Locale } from "./i18n";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const v = store.get("locale")?.value;
  return v === "en" ? "en" : v === "ar" ? "ar" : defaultLocale;
}
