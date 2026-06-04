import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import ProductForm from "@/components/admin/ProductForm";
import type { Category, Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditProduct({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: product }, { data: cats }] = await Promise.all([
    supabase.from("store_products").select("*").eq("id", id).single(),
    supabase.from("store_categories").select("*").order("sort_order", { ascending: true }),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">تعديل المنتج</h1>
      <ProductForm categories={(cats ?? []) as Category[]} product={product as Product} />
    </div>
  );
}
