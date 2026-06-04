"use client";

import Image from "next/image";
import Link from "next/link";
import { useI18n } from "./I18nProvider";
import { useCart } from "./CartProvider";
import type { StoreSettings } from "@/lib/types";

export default function CartView({ settings }: { settings: StoreSettings }) {
  const { t, L, price } = useI18n();
  const { items, subtotal, setQty, remove, ready } = useCart();
  const currency = settings.currency_symbol;

  const freeOver = settings.free_shipping_over;
  const shipping =
    freeOver != null && subtotal >= freeOver ? 0 : Number(settings.shipping_flat);
  const total = subtotal + (items.length ? shipping : 0);

  if (!ready) return <div className="py-20 text-center text-ink/40">…</div>;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="mb-4 text-6xl">🛍️</div>
        <h2 className="text-xl font-extrabold text-brand-800">{t("cart_empty")}</h2>
        <p className="mt-2 text-ink/60">{t("cart_empty_sub")}</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-brand-600 px-7 py-3 font-bold text-white transition hover:bg-brand-700"
        >
          {t("continue_shopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">{t("cart_title")}</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.product_id}
              className="flex gap-4 rounded-2xl border border-brand-100 bg-white p-3"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-50"
              >
                {item.image_url && (
                  <Image src={item.image_url} alt="" fill className="object-cover" />
                )}
              </Link>
              <div className="flex flex-1 flex-col">
                <Link
                  href={`/products/${item.slug}`}
                  className="font-bold text-ink hover:text-brand-600"
                >
                  {L(item, "name")}
                </Link>
                <span className="text-brand-700 font-extrabold">
                  {price(item.price, currency)}
                </span>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-brand-200">
                    <button
                      onClick={() => setQty(item.product_id, item.quantity - 1)}
                      className="grid h-8 w-8 place-items-center font-bold text-brand-700"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => setQty(item.product_id, item.quantity + 1)}
                      className="grid h-8 w-8 place-items-center font-bold text-brand-700"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => remove(item.product_id)}
                    className="text-sm font-semibold text-ink/40 hover:text-brand-600"
                  >
                    {t("remove")}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* summary */}
        <div className="h-fit rounded-2xl border border-brand-100 bg-white p-5 lg:sticky lg:top-24">
          <h3 className="mb-4 font-extrabold text-brand-800">{t("order_summary")}</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/60">{t("subtotal")}</span>
              <span className="font-semibold">{price(subtotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/60">{t("shipping")}</span>
              <span className="font-semibold">
                {shipping === 0 ? t("free") : price(shipping, currency)}
              </span>
            </div>
            {freeOver != null && subtotal < freeOver && (
              <p className="rounded-lg bg-brand-50 p-2 text-xs text-brand-700">
                {t("free_shipping_hint")} {price(freeOver, currency)}
              </p>
            )}
            <div className="my-2 border-t border-brand-100" />
            <div className="flex justify-between text-base">
              <span className="font-bold">{t("total")}</span>
              <span className="font-extrabold text-brand-700">{price(total, currency)}</span>
            </div>
          </div>
          <Link
            href="/checkout"
            className="mt-5 block rounded-xl bg-brand-600 py-3 text-center font-bold text-white transition hover:bg-brand-700"
          >
            {t("checkout")}
          </Link>
          <Link
            href="/products"
            className="mt-2 block py-2 text-center text-sm font-semibold text-brand-600"
          >
            {t("continue_shopping")}
          </Link>
        </div>
      </div>
    </div>
  );
}
