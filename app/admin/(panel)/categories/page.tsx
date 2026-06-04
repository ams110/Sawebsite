import { requireAdmin } from "@/lib/admin";
import CategoriesManager from "@/components/admin/CategoriesManager";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminCategories() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("store_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">الأقسام</h1>
      <CategoriesManager initial={(data ?? []) as Category[]} />
    </div>
  );
}
