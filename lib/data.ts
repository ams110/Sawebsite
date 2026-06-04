import { createClient } from "./supabase/server";
import type { Category, Product, StoreSettings } from "./types";

export async function getSettings(): Promise<StoreSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .single();
  return data as StoreSettings;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("store_categories")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  return (data ?? []) as Category[];
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("store_products")
    .select("*")
    .eq("active", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(8);
  return (data ?? []) as Product[];
}

export async function getProducts(opts: {
  category?: string;
  sort?: string;
}): Promise<Product[]> {
  const supabase = await createClient();
  let categoryId: string | undefined;
  if (opts.category && opts.category !== "all") {
    const { data: cat } = await supabase
      .from("store_categories")
      .select("id")
      .eq("slug", opts.category)
      .single();
    categoryId = cat?.id;
  }

  let query = supabase.from("store_products").select("*").eq("active", true);
  if (categoryId) query = query.eq("category_id", categoryId);

  if (opts.sort === "price_low") query = query.order("price", { ascending: true });
  else if (opts.sort === "price_high")
    query = query.order("price", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data } = await query;
  return (data ?? []) as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("store_products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .single();
  return (data as Product) ?? null;
}

export async function getRelated(
  categoryId: string | null,
  excludeId: string
): Promise<Product[]> {
  if (!categoryId) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("store_products")
    .select("*")
    .eq("active", true)
    .eq("category_id", categoryId)
    .neq("id", excludeId)
    .limit(4);
  return (data ?? []) as Product[];
}
