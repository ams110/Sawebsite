"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "./I18nProvider";
import { useCart } from "./CartProvider";
import { createClient } from "@/lib/supabase/client";
import type { StoreSettings } from "@/lib/types";

export default function CheckoutView({ settings }: { settings: StoreSettings }) {
  const { t, L, price, locale } = useI18n();
  const { items, subtotal, clear, ready } = useCart();
  const router = useRouter();
  const currency = settings.currency_symbol;

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    notes: "",
  });
  const [method, setMethod] = useState<"cod" | "card">(
    settings.enable_cod ? "cod" : "card"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const freeOver = settings.free_shipping_over;
  const shipping =
    freeOver != null && subtotal >= freeOver ? 0 : Number(settings.shipping_flat);
  const total = subtotal + shipping;

  if (!ready) return <div className="py-20 text-center text-ink/40">…</div>;
  if (items.length === 0) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="text-ink/60">{t("cart_empty")}</p>
        <Link href="/products" className="mt-4 inline-block font-bold text-brand-600">
          {t("continue_shopping")}
        </Link>
      </div>
    );
  }

  const set = (k: keyof typeof form, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError(t("required_fields"));
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const payload = {
        customer: form,
        payment_method: method,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      };
      const { data, error: rpcError } = await supabase.rpc("create_order", { payload });
      if (rpcError) throw rpcError;

      const orderNumber = (data as { order_number: string }).order_number;
      const orderId = (data as { order_id: string }).order_id;

      if (method === "card") {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_id: orderId, order_number: orderNumber, locale }),
        });
        const j = await res.json();
        if (!res.ok || !j.url) throw new Error(j.error || "card_error");
        clear();
        window.location.href = j.url;
        return;
      }

      clear();
      router.push(`/checkout/success?order=${orderNumber}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(
        msg.includes("OUT_OF_STOCK")
          ? t("out_of_stock")
          : msg.includes("not configured") || msg.includes("card_error")
          ? locale === "ar"
            ? "الدفع بالبطاقة غير مُفعّل حالياً. يرجى اختيار الدفع عند الاستلام."
            : "Card payment isn't enabled yet. Please choose cash on delivery."
          : t("error_generic")
      );
      setLoading(false);
    }
  };

  const field =
    "w-full rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

  return (
    <form onSubmit={submit} className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">{t("checkout_title")}</h1>
      <div className="grid gap-8 lg:grid-cols-3">
        {/* form */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <h3 className="mb-4 font-bold text-brand-800">{t("customer_info")}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className={field} placeholder={t("full_name") + " *"} value={form.name} onChange={(e) => set("name", e.target.value)} />
              <input className={field} placeholder={t("phone") + " *"} value={form.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" />
              <input className={`${field} sm:col-span-2`} placeholder={t("email_optional")} value={form.email} onChange={(e) => set("email", e.target.value)} inputMode="email" />
              <input className={field} placeholder={t("city")} value={form.city} onChange={(e) => set("city", e.target.value)} />
              <input className={field} placeholder={t("address") + " *"} value={form.address} onChange={(e) => set("address", e.target.value)} />
              <textarea className={`${field} sm:col-span-2`} placeholder={t("notes_optional")} value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} />
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <h3 className="mb-4 font-bold text-brand-800">{t("payment_method")}</h3>
            <div className="space-y-3">
              {settings.enable_cod && (
                <label className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition ${method === "cod" ? "border-brand-500 bg-brand-50" : "border-brand-100"}`}>
                  <input type="radio" name="pm" checked={method === "cod"} onChange={() => setMethod("cod")} className="accent-brand-600" />
                  <span className="text-2xl">💵</span>
                  <span>
                    <span className="block font-bold text-ink">{t("cod")}</span>
                    <span className="block text-xs text-ink/60">{t("cod_desc")}</span>
                  </span>
                </label>
              )}
              {settings.enable_card && (
                <label className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition ${method === "card" ? "border-brand-500 bg-brand-50" : "border-brand-100"}`}>
                  <input type="radio" name="pm" checked={method === "card"} onChange={() => setMethod("card")} className="accent-brand-600" />
                  <span className="text-2xl">💳</span>
                  <span>
                    <span className="block font-bold text-ink">{t("card")}</span>
                    <span className="block text-xs text-ink/60">{t("card_desc")}</span>
                  </span>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* summary */}
        <div className="h-fit rounded-2xl border border-brand-100 bg-white p-5 lg:sticky lg:top-24">
          <h3 className="mb-4 font-extrabold text-brand-800">{t("order_summary")}</h3>
          <div className="mb-4 max-h-56 space-y-3 overflow-y-auto">
            {items.map((i) => (
              <div key={i.product_id} className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                  {i.image_url && <Image src={i.image_url} alt="" fill className="object-cover" />}
                  <span className="absolute -top-1 ltr:-right-1 rtl:-left-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                    {i.quantity}
                  </span>
                </div>
                <span className="flex-1 truncate text-sm">{L(i, "name")}</span>
                <span className="text-sm font-bold">{price(i.price * i.quantity, currency)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-brand-100 pt-3 text-sm">
            <div className="flex justify-between"><span className="text-ink/60">{t("subtotal")}</span><span className="font-semibold">{price(subtotal, currency)}</span></div>
            <div className="flex justify-between"><span className="text-ink/60">{t("shipping")}</span><span className="font-semibold">{shipping === 0 ? t("free") : price(shipping, currency)}</span></div>
            <div className="flex justify-between border-t border-brand-100 pt-2 text-base"><span className="font-bold">{t("total")}</span><span className="font-extrabold text-brand-700">{price(total, currency)}</span></div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-brand-600 py-3.5 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? t("processing") : t("place_order")}
          </button>
        </div>
      </div>
    </form>
  );
}
