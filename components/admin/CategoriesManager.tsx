"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";

function slugify(s: string) {
  return (
    s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40) ||
    "cat"
  );
}

export default function CategoriesManager({ initial }: { initial: Category[] }) {
  const [cats, setCats] = useState(initial);
  const [f, setF] = useState({ name_ar: "", name_en: "", image_url: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const reload = async () => {
    const supabase = createClient();
    const { data } = await supabase.from("store_categories").select("*").order("sort_order");
    setCats((data ?? []) as Category[]);
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!f.name_ar.trim()) return setError("الاسم بالعربي مطلوب");
    setBusy(true);
    const supabase = createClient();
    const { error: err } = await supabase.from("store_categories").insert({
      name_ar: f.name_ar.trim(),
      name_en: f.name_en.trim() || f.name_ar.trim(),
      image_url: f.image_url.trim(),
      slug: `${slugify(f.name_en || f.name_ar)}-${Math.random().toString(36).slice(2, 5)}`,
      sort_order: cats.length + 1,
    });
    setBusy(false);
    if (err) return setError(err.message);
    setF({ name_ar: "", name_en: "", image_url: "" });
    reload();
  };

  const del = async (id: string) => {
    if (!confirm("حذف القسم؟ (المنتجات لن تُحذف لكن ستفقد قسمها)")) return;
    const supabase = createClient();
    await supabase.from("store_categories").delete().eq("id", id);
    reload();
  };

  const toggle = async (c: Category) => {
    const supabase = createClient();
    await supabase.from("store_categories").update({ active: !c.active }).eq("id", c.id);
    reload();
  };

  const input =
    "w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={add} className="h-fit space-y-3 rounded-2xl border border-brand-100 bg-white p-5">
        <h3 className="font-bold text-brand-800">إضافة قسم</h3>
        <input className={input} placeholder="الاسم بالعربي *" value={f.name_ar} onChange={(e) => setF({ ...f, name_ar: e.target.value })} />
        <input className={input} placeholder="الاسم بالإنجليزي" dir="ltr" value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} />
        <input className={input} placeholder="رابط الصورة" dir="ltr" value={f.image_url} onChange={(e) => setF({ ...f, image_url: e.target.value })} />
        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-brand-600 py-2.5 font-bold text-white hover:bg-brand-700 disabled:opacity-60">
          {busy ? "..." : "إضافة"}
        </button>
      </form>

      <div className="space-y-3 lg:col-span-2">
        {cats.map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white p-3">
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-50">
              {c.image_url && <Image src={c.image_url} alt="" fill className="object-cover" />}
            </span>
            <div className="flex-1">
              <div className="font-bold text-brand-800">{c.name_ar}</div>
              <div className="text-xs text-ink/50" dir="ltr">{c.name_en} · {c.slug}</div>
            </div>
            <button onClick={() => toggle(c)} className="rounded-lg border border-brand-200 px-2.5 py-1 text-xs font-bold text-brand-700 hover:bg-brand-50">
              {c.active ? "إخفاء" : "إظهار"}
            </button>
            <button onClick={() => del(c.id)} className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50">
              حذف
            </button>
          </div>
        ))}
        {cats.length === 0 && <p className="py-10 text-center text-ink/50">لا توجد أقسام.</p>}
      </div>
    </div>
  );
}
