"use client";

import Link from "next/link";
import { useI18n } from "./I18nProvider";
import type { Category, StoreSettings } from "@/lib/types";

export default function Footer({
  settings,
  categories,
}: {
  settings: StoreSettings;
  categories: Category[];
}) {
  const { t, L } = useI18n();
  const brand = L(settings, "store_name") || t("brand_fallback");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-brand-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 7V6a4 4 0 0 1 8 0v1" />
                <path d="M4 7h16l-1.2 12.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 7Z" />
              </svg>
            </span>
            <span className="text-lg font-extrabold text-brand-800">{brand}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/60">
            {t("footer_about")}
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-bold text-brand-800">{t("footer_links")}</h4>
          <ul className="space-y-2 text-sm text-ink/70">
            <li><Link href="/products" className="hover:text-brand-600">{t("nav_shop")}</Link></li>
            <li><Link href="/track" className="hover:text-brand-600">{t("nav_track")}</Link></li>
            <li><Link href="/cart" className="hover:text-brand-600">{t("nav_cart")}</Link></li>
            {categories.slice(0, 3).map((c) => (
              <li key={c.id}>
                <Link href={`/products?category=${c.slug}`} className="hover:text-brand-600">
                  {L(c, "name")}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-bold text-brand-800">{t("footer_contact")}</h4>
          <ul className="space-y-2 text-sm text-ink/70">
            {settings.phone && <li>📞 {settings.phone}</li>}
            {settings.email && <li>✉️ {settings.email}</li>}
            {L(settings, "address") && <li>📍 {L(settings, "address")}</li>}
          </ul>
          <div className="mt-3 flex gap-2">
            {settings.whatsapp && (
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
              >
                WA
              </a>
            )}
            {settings.instagram && (
              <a
                href={settings.instagram.startsWith("http") ? settings.instagram : `https://instagram.com/${settings.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
              >
                IG
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-brand-100 py-4 text-center text-xs text-ink/50">
        © {year} {brand} — {t("rights")}
      </div>
    </footer>
  );
}
