import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import ProductActions from "@/components/admin/ProductActions";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("store_products")
    .select("*")
    .order("created_at", { ascending: false });
  const products = (data ?? []) as Product[];

  const { data: settings } = await supabase
    .from("store_settings").select("currency_symbol").eq("id", 1).single();
  const cur = settings?.currency_symbol ?? "₪";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-brand-800">المنتجات</h1>
        <Link href="/admin/products/new" className="rounded-xl bg-brand-600 px-5 py-2.5 font-bold text-white transition hover:bg-brand-700">
          + إضافة منتج
        </Link>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white">
        {products.length === 0 ? (
          <p className="py-16 text-center text-ink/50">لا توجد منتجات بعد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-ink/50">
                  <th className="p-3 text-start">المنتج</th>
                  <th className="p-3 text-start">السعر</th>
                  <th className="p-3 text-start">التكلفة</th>
                  <th className="p-3 text-start">المخزون</th>
                  <th className="p-3 text-start">الحالة</th>
                  <th className="p-3 text-start"></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-brand-50 hover:bg-brand-50/40">
                    <td className="p-3">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                          {p.images?.[0] && <Image src={p.images[0]} alt="" fill className="object-cover" />}
                        </span>
                        <span className="font-bold text-brand-700">{p.name_ar}</span>
                      </Link>
                    </td>
                    <td className="p-3 font-semibold">
                      {formatPrice(p.sale_price ?? p.price, cur, "ar")}
                      {p.sale_price != null && (
                        <span className="ms-1 text-xs text-ink/40 line-through">{formatPrice(p.price, cur, "ar")}</span>
                      )}
                    </td>
                    <td className="p-3 text-ink/60">{formatPrice(p.cost, cur, "ar")}</td>
                    <td className="p-3">
                      <span className={p.stock <= 3 ? "font-bold text-red-600" : ""}>{p.stock}</span>
                    </td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.active ? "bg-emerald-50 text-emerald-600" : "bg-ink/10 text-ink/50"}`}>
                        {p.active ? "مُفعّل" : "مخفي"}
                      </span>
                    </td>
                    <td className="p-3"><ProductActions id={p.id} active={p.active} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
