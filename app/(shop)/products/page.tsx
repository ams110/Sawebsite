import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { getLocale } from "@/lib/locale-server";
import { getDict } from "@/lib/i18n";

export const revalidate = 30;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const locale = await getLocale();
  const d = getDict(locale);
  const category = sp.category ?? "all";
  const sort = sp.sort ?? "newest";

  const [settings, categories, products] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ category, sort }),
  ]);

  const chipBase =
    "rounded-full px-4 py-2 text-sm font-bold transition whitespace-nowrap";
  const active = "bg-brand-600 text-white";
  const idle = "bg-white text-ink/70 border border-brand-100 hover:bg-brand-50";

  const sortOptions = [
    { key: "newest", label: d.sort_newest },
    { key: "price_low", label: d.sort_price_low },
    { key: "price_high", label: d.sort_price_high },
  ];

  const qp = (next: { category?: string; sort?: string }) => {
    const params = new URLSearchParams();
    const c = next.category ?? category;
    const s = next.sort ?? sort;
    if (c && c !== "all") params.set("category", c);
    if (s && s !== "newest") params.set("sort", s);
    const str = params.toString();
    return str ? `/products?${str}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800 md:text-3xl">
        {category === "all"
          ? d.all_products
          : locale === "ar"
          ? categories.find((c) => c.slug === category)?.name_ar ?? d.all_products
          : categories.find((c) => c.slug === category)?.name_en ?? d.all_products}
      </h1>

      {/* category chips */}
      <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        <Link href={qp({ category: "all" })} className={`${chipBase} ${category === "all" ? active : idle}`}>
          {d.filter_all}
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={qp({ category: c.slug })}
            className={`${chipBase} ${category === c.slug ? active : idle}`}
          >
            {locale === "ar" ? c.name_ar : c.name_en}
          </Link>
        ))}
      </div>

      {/* sort */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink/60">{d.sort_by}:</span>
        {sortOptions.map((o) => (
          <Link
            key={o.key}
            href={qp({ sort: o.key })}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              sort === o.key ? "bg-brand-100 text-brand-700" : "text-ink/50 hover:bg-brand-50"
            }`}
          >
            {o.label}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-200 py-20 text-center text-ink/50">
          {d.no_products}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} currency={settings.currency_symbol} />
          ))}
        </div>
      )}
    </div>
  );
}
