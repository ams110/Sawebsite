import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import { getProductBySlug, getRelated, getSettings } from "@/lib/data";
import { getLocale } from "@/lib/locale-server";
import { getDict } from "@/lib/i18n";

export const revalidate = 30;

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const locale = await getLocale();
  const d = getDict(locale);
  const [settings, related] = await Promise.all([
    getSettings(),
    getRelated(product.category_id, product.id),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <ProductDetail product={product} currency={settings.currency_symbol} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-extrabold text-brand-800">
            {d.related}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} currency={settings.currency_symbol} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
