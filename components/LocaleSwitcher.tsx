"use client";

import { useI18n } from "./I18nProvider";

export default function LocaleSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n();
  return (
    <button
      onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
      className={`inline-flex items-center gap-1 rounded-full border border-brand-200 bg-white/70 px-3 py-1.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 ${
        compact ? "" : ""
      }`}
      aria-label="Switch language"
    >
      <span>🌐</span>
      <span>{locale === "ar" ? "EN" : "ع"}</span>
    </button>
  );
}
