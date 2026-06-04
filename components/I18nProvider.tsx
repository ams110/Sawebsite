"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { dictionaries, getDict, type Dict, type Locale } from "@/lib/i18n";
import { formatPrice as fmt } from "@/lib/format";

type Ctx = {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: (key: keyof Dict) => string;
  setLocale: (l: Locale) => void;
  price: (amount: number, symbol: string) => string;
  L: <T extends Record<string, unknown>>(obj: T, base: string) => string;
};

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const router = useRouter();
  const dict = getDict(locale);

  const setLocale = useCallback(
    (l: Locale) => {
      document.cookie = `locale=${l}; path=/; max-age=31536000`;
      setLocaleState(l);
      router.refresh();
    },
    [router]
  );

  const value: Ctx = {
    locale,
    dir: dictionaries[locale].dir as "rtl" | "ltr",
    t: (key) => (dict[key] as string) ?? String(key),
    setLocale,
    price: (amount, symbol) => fmt(amount, symbol, locale),
    L: (obj, base) =>
      (obj[`${base}_${locale}`] as string) ||
      (obj[`${base}_ar`] as string) ||
      "",
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
