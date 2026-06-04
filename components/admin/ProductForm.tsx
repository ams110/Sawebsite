"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product } from "@/lib/types";

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product"
  );
}

export default function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: Product;
}) {
  const router = useRouter();
  const editing = !!product;
  const [f, setF] = useState({
    name_ar: product?.name_ar ?? "",
    name_en: product?.name_en ?? "",
    category_id: product?.category_id ?? (categories[0]?.id ?? ""),
    price: String(product?.price ?? ""),
    sale_price: product?.sale_price != null ? String(product.sale_price) : "",
    cost: String(product?.cost ?? ""),
    stock: String(product?.stock ?? "0"),
    sku: product?.sku ?? "",
    description_ar: product?.description_ar ?? "",
    description_en: product?.description_en ?? "",
    images: (product?.images ?? []).join("\n"),
    featured: product?.featured ?? false,
    active: product?.active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof f, v: string | boolean) =>
    setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!f.name_ar.trim() || !f.price) {
      setError("الاسم بالعربي والسعر مطلوبان");
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const images = f.images.split("\n").map((s) => s.trim()).filter(Boolean);
    const payload = {
      name_ar: f.name_ar.trim(),
      name_en: f.name_en.trim() || f.name_ar.trim(),
      category_id: f.category_id || null,
      price: Number(f.price),
      sale_price: f.sale_price ? Number(f.sale_price) : null,
      cost: f.cost ? Number(f.cost) : 0,
      stock: Number(f.stock) || 0,
      sku: f.sku.trim(),
      description_ar: f.description_ar.trim(),
      description_en: f.description_en.trim(),
      images,
      featured: f.featured,
      active: f.active,
    };

    let err;
    if (editing) {
      ({ error: err } = await supabase
        .from("store_products")
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq("id", product!.id));
    } else {
      const slug = `${slugify(f.name_en || f.name_ar)}-${Math.random().toString(36).slice(2, 6)}`;
      ({ error: err } = await supabase
        .from("store_products")
        .insert({ ...payload, slug }));
    }
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  };

  const input =
    "w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
  const label = "mb-1 block text-sm font-semibold text-ink/70";

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-5">
      <div className="grid gap-4 rounded-2xl border border-brand-100 bg-white p-5 sm:grid-cols-2">
        <div>
          <label className={label}>الاسم (عربي) *</label>
          <input className={input} value={f.name_ar} onChange={(e) => set("name_ar", e.target.value)} />
        </div>
        <div>
          <label className={label}>الاسم (إنجليزي)</label>
          <input className={input} value={f.name_en} onChange={(e) => set("name_en", e.target.value)} dir="ltr" />
        </div>
        <div>
          <label className={label}>القسم</label>
          <select className={input} value={f.category_id} onChange={(e) => set("category_id", e.target.value)}>
            <option value="">— بدون —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name_ar}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>الكود (SKU)</label>
          <input className={input} value={f.sku} onChange={(e) => set("sku", e.target.value)} dir="ltr" />
        </div>
        <div>
          <label className={label}>السعر *</label>
          <input className={input} type="number" step="0.01" value={f.price} onChange={(e) => set("price", e.target.value)} />
        </div>
        <div>
          <label className={label}>سعر التخفيض (اختياري)</label>
          <input className={input} type="number" step="0.01" value={f.sale_price} onChange={(e) => set("sale_price", e.target.value)} />
        </div>
        <div>
          <label className={label}>التكلفة (للأرباح)</label>
          <input className={input} type="number" step="0.01" value={f.cost} onChange={(e) => set("cost", e.target.value)} />
        </div>
        <div>
          <label className={label}>الكمية المتوفرة</label>
          <input className={input} type="number" value={f.stock} onChange={(e) => set("stock", e.target.value)} />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-brand-100 bg-white p-5">
        <div>
          <label className={label}>الوصف (عربي)</label>
          <textarea className={input} rows={3} value={f.description_ar} onChange={(e) => set("description_ar", e.target.value)} />
        </div>
        <div>
          <label className={label}>الوصف (إنجليزي)</label>
          <textarea className={input} rows={3} value={f.description_en} onChange={(e) => set("description_en", e.target.value)} dir="ltr" />
        </div>
        <div>
          <label className={label}>روابط الصور (رابط في كل سطر)</label>
          <textarea className={input} rows={3} value={f.images} onChange={(e) => set("images", e.target.value)} dir="ltr" placeholder="https://..." />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 rounded-2xl border border-brand-100 bg-white p-5">
        <label className="flex items-center gap-2 font-semibold text-ink/70">
          <input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-brand-600" />
          منتج مميّز (يظهر بالصفحة الرئيسية)
        </label>
        <label className="flex items-center gap-2 font-semibold text-ink/70">
          <input type="checkbox" checked={f.active} onChange={(e) => set("active", e.target.checked)} className="h-4 w-4 accent-brand-600" />
          مُفعّل (ظاهر بالمتجر)
        </label>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="rounded-xl bg-brand-600 px-8 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
          {saving ? "جارٍ الحفظ..." : editing ? "حفظ التعديلات" : "إضافة المنتج"}
        </button>
        <button type="button" onClick={() => router.back()} className="rounded-xl border border-brand-200 px-6 py-3 font-bold text-ink/70 hover:bg-brand-50">
          إلغاء
        </button>
      </div>
    </form>
  );
}
