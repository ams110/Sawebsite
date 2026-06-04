import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getCategories, getFeaturedProducts, getSettings } from "@/lib/data";
import { getLocale } from "@/lib/locale-server";
import { getDict } from "@/lib/i18n";

export const revalidate = 60;

export default async function HomePage() {
  const locale = await getLocale();
  const d = getDict(locale);
  const [settings, categories, featured] = await Promise.all([
    getSettings(),
    getCategories(),
    getFeaturedProducts(),
  ]);

  const brand =
    locale === "ar" ? settings.store_name_ar : settings.store_name_en;
  const tagline =
    locale === "ar" ? settings.tagline_ar : settings.tagline_en;

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {settings.hero_image_url && (
            <Image
              src={settings.hero_image_url}
              alt={brand}
              fill
              priority
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-brand-900/55 to-brand-800/40" />
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center sm:px-6 md:py-32">
          <span className="mb-4 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur">
            ✦ {brand} ✦
          </span>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-white drop-shadow md:text-6xl">
            {tagline}
          </h1>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-white px-8 py-3.5 font-bold text-brand-700 shadow-lg transition hover:bg-brand-50"
            >
              {d.hero_cta}
            </Link>
            <Link
              href="#categories"
              className="rounded-full border-2 border-white/70 px-8 py-3.5 font-bold text-white transition hover:bg-white/10"
            >
              {d.hero_secondary}
            </Link>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold text-brand-800 md:text-3xl">
            {d.shop_categories}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl shadow-sm"
            >
              {c.image_url && (
                <Image
                  src={c.image_url}
                  alt={locale === "ar" ? c.name_ar : c.name_en}
                  fill
                  sizes="(max-width:640px) 50vw, 20vw"
                  className="object-cover transition duration-500 group-hover:scale-110"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-3 text-center font-bold text-white">
                {locale === "ar" ? c.name_ar : c.name_en}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-brand-800 md:text-3xl">
              {d.featured}
            </h2>
            <p className="mt-1 text-sm text-ink/60">{d.featured_sub}</p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-bold text-brand-600 hover:text-brand-700"
          >
            {d.view_all} ←
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={settings.currency_symbol}
            />
          ))}
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-brand-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          {[
            { icon: "🚚", ar: "توصيل سريع", en: "Fast delivery", ar2: "لكل المناطق", en2: "to all areas" },
            { icon: "💎", ar: "جودة مضمونة", en: "Guaranteed quality", ar2: "منتجات أصلية", en2: "authentic products" },
            { icon: "💳", ar: "دفع مرن", en: "Flexible payment", ar2: "كاش أو بطاقة", en2: "cash or card" },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-50 text-2xl">
                {f.icon}
              </span>
              <div>
                <div className="font-bold text-brand-800">
                  {locale === "ar" ? f.ar : f.en}
                </div>
                <div className="text-sm text-ink/60">
                  {locale === "ar" ? f.ar2 : f.en2}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
