import { requireAdmin } from "@/lib/admin";
import ProductForm from "@/components/admin/ProductForm";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("store_categories")
    .select("*")
    .order("sort_order", { ascending: true });
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">إضافة منتج جديد</h1>
      <ProductForm categories={(data ?? []) as Category[]} />
    </div>
  );
}
