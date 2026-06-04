"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { StoreSettings } from "@/lib/types";

export default function SettingsForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [f, setF] = useState({
    store_name_ar: settings.store_name_ar ?? "",
    store_name_en: settings.store_name_en ?? "",
    tagline_ar: settings.tagline_ar ?? "",
    tagline_en: settings.tagline_en ?? "",
    currency_code: settings.currency_code ?? "ILS",
    currency_symbol: settings.currency_symbol ?? "₪",
    shipping_flat: String(settings.shipping_flat ?? 0),
    free_shipping_over: settings.free_shipping_over != null ? String(settings.free_shipping_over) : "",
    phone: settings.phone ?? "",
    whatsapp: settings.whatsapp ?? "",
    instagram: settings.instagram ?? "",
    email: settings.email ?? "",
    address_ar: settings.address_ar ?? "",
    address_en: settings.address_en ?? "",
    hero_image_url: settings.hero_image_url ?? "",
    enable_cod: settings.enable_cod,
    enable_card: settings.enable_card,
  });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setDone(false);
    const supabase = createClient();
    const { error: err } = await supabase
      .from("store_settings")
      .update({
        ...f,
        shipping_flat: Number(f.shipping_flat) || 0,
        free_shipping_over: f.free_shipping_over ? Number(f.free_shipping_over) : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    setSaving(false);
    if (err) return setError(err.message);
    setDone(true);
    router.refresh();
    setTimeout(() => setDone(false), 1500);
  };

  const input =
    "w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500";
  const label = "mb-1 block text-sm font-semibold text-ink/70";

  return (
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <div className="grid gap-4 rounded-2xl border border-brand-100 bg-white p-5 sm:grid-cols-2">
        <h3 className="sm:col-span-2 font-bold text-brand-800">معلومات المتجر</h3>
        <div><label className={label}>اسم المتجر (عربي)</label><input className={input} value={f.store_name_ar} onChange={(e) => set("store_name_ar", e.target.value)} /></div>
        <div><label className={label}>اسم المتجر (إنجليزي)</label><input className={input} dir="ltr" value={f.store_name_en} onChange={(e) => set("store_name_en", e.target.value)} /></div>
        <div><label className={label}>الشعار/الوصف (عربي)</label><input className={input} value={f.tagline_ar} onChange={(e) => set("tagline_ar", e.target.value)} /></div>
        <div><label className={label}>الشعار/الوصف (إنجليزي)</label><input className={input} dir="ltr" value={f.tagline_en} onChange={(e) => set("tagline_en", e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={label}>صورة الواجهة (Hero)</label><input className={input} dir="ltr" value={f.hero_image_url} onChange={(e) => set("hero_image_url", e.target.value)} /></div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-brand-100 bg-white p-5 sm:grid-cols-3">
        <h3 className="sm:col-span-3 font-bold text-brand-800">العملة والشحن</h3>
        <div><label className={label}>رمز العملة</label><input className={input} value={f.currency_symbol} onChange={(e) => set("currency_symbol", e.target.value)} /></div>
        <div><label className={label}>كود العملة (ISO)</label><input className={input} dir="ltr" value={f.currency_code} onChange={(e) => set("currency_code", e.target.value)} /></div>
        <div></div>
        <div><label className={label}>قيمة الشحن</label><input className={input} type="number" step="0.01" value={f.shipping_flat} onChange={(e) => set("shipping_flat", e.target.value)} /></div>
        <div><label className={label}>شحن مجاني فوق (فارغ = لا يوجد)</label><input className={input} type="number" step="0.01" value={f.free_shipping_over} onChange={(e) => set("free_shipping_over", e.target.value)} /></div>
      </div>

      <div className="flex flex-wrap gap-6 rounded-2xl border border-brand-100 bg-white p-5">
        <h3 className="w-full font-bold text-brand-800">طرق الدفع</h3>
        <label className="flex items-center gap-2 font-semibold text-ink/70">
          <input type="checkbox" checked={f.enable_cod} onChange={(e) => set("enable_cod", e.target.checked)} className="h-4 w-4 accent-brand-600" /> الدفع عند الاستلام
        </label>
        <label className="flex items-center gap-2 font-semibold text-ink/70">
          <input type="checkbox" checked={f.enable_card} onChange={(e) => set("enable_card", e.target.checked)} className="h-4 w-4 accent-brand-600" /> الدفع بالبطاقة (يتطلب مفاتيح Stripe)
        </label>
      </div>

      <div className="grid gap-4 rounded-2xl border border-brand-100 bg-white p-5 sm:grid-cols-2">
        <h3 className="sm:col-span-2 font-bold text-brand-800">معلومات التواصل</h3>
        <div><label className={label}>الهاتف</label><input className={input} dir="ltr" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><label className={label}>واتساب (مع رمز الدولة)</label><input className={input} dir="ltr" value={f.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} /></div>
        <div><label className={label}>إنستغرام</label><input className={input} dir="ltr" value={f.instagram} onChange={(e) => set("instagram", e.target.value)} /></div>
        <div><label className={label}>البريد الإلكتروني</label><input className={input} dir="ltr" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div><label className={label}>العنوان (عربي)</label><input className={input} value={f.address_ar} onChange={(e) => set("address_ar", e.target.value)} /></div>
        <div><label className={label}>العنوان (إنجليزي)</label><input className={input} dir="ltr" value={f.address_en} onChange={(e) => set("address_en", e.target.value)} /></div>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-600">{error}</p>}

      <button type="submit" disabled={saving} className="rounded-xl bg-brand-600 px-8 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
        {saving ? "جارٍ الحفظ..." : done ? "تم الحفظ ✓" : "حفظ الإعدادات"}
      </button>
    </form>
  );
}
