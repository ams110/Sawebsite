import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";
import { CartProvider } from "@/components/CartProvider";
import { getLocale } from "@/lib/locale-server";
import { dictionaries } from "@/lib/i18n";

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "لمسة أناقة | Lamset Anaqa",
  description: "متجر الشنط والإكسسوارات الأنيقة — Elegant bags & accessories store",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const dir = dictionaries[locale].dir;

  return (
    <html lang={locale} dir={dir} className={`${tajawal.variable} h-full antialiased`}>
      <body className="min-h-full">
        <I18nProvider initialLocale={locale}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
