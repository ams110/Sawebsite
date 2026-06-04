"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "./I18nProvider";
import { useCart } from "./CartProvider";
import LocaleSwitcher from "./LocaleSwitcher";
import type { Category, StoreSettings } from "@/lib/types";

export default function Navbar({
  settings,
  categories,
}: {
  settings: StoreSettings;
  categories: Category[];
}) {
  const { t, L, locale } = useI18n();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const brand = L(settings, "store_name") || t("brand_fallback");

  const links = [
    { href: "/", label: t("nav_home") },
    { href: "/products", label: t("nav_shop") },
    { href: "/track", label: t("nav_track") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* mobile menu btn */}
        <button
          className="grid h-10 w-10 place-items-center rounded-lg text-brand-700 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white shadow-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 7V6a4 4 0 0 1 8 0v1" />
              <path d="M4 7h16l-1.2 12.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 7Z" />
            </svg>
          </span>
          <span className="text-lg font-extrabold tracking-tight text-brand-800">
            {brand}
          </span>
        </Link>

        {/* desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-semibold text-ink/80 transition hover:text-brand-600"
            >
              {l.label}
            </Link>
          ))}
          <div className="group relative">
            <button className="text-sm font-semibold text-ink/80 transition hover:text-brand-600">
              {t("nav_categories")}
            </button>
            <div className="invisible absolute top-full mt-2 w-52 rounded-xl border border-brand-100 bg-white p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/products?category=${c.slug}`}
                  className="block rounded-lg px-3 py-2 text-sm text-ink/80 hover:bg-brand-50 hover:text-brand-700"
                >
                  {L(c, "name")}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <Link
            href="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-full text-brand-700 transition hover:bg-brand-50"
            aria-label={t("nav_cart")}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
            {count > 0 && (
              <span className="absolute -top-0.5 ltr:-right-0.5 rtl:-left-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* mobile drawer */}
      {open && (
        <div className="border-t border-brand-100 bg-white px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 font-semibold text-ink/80 hover:bg-brand-50"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-1 px-3 pt-2 text-xs font-bold uppercase tracking-wide text-brand-400">
              {t("nav_categories")}
            </div>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-ink/70 hover:bg-brand-50"
              >
                {locale === "ar" ? c.name_ar : c.name_en}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
