"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "./I18nProvider";
import { useCart } from "./CartProvider";
import type { Product } from "@/lib/types";

export default function ProductCard({
  product,
  currency,
}: {
  product: Product;
  currency: string;
}) {
  const { t, L, price } = useI18n();
  const { add } = useCart();
  const [done, setDone] = useState(false);

  const name = L(product, "name");
  const hasSale = product.sale_price != null && product.sale_price < product.price;
  const current = hasSale ? product.sale_price! : product.price;
  const soldOut = product.stock <= 0;
  const img = product.images?.[0] || "";

  const handleAdd = () => {
    if (soldOut) return;
    add({
      product_id: product.id,
      slug: product.slug,
      name_ar: product.name_ar,
      name_en: product.name_en,
      price: current,
      image_url: img,
      stock: product.stock,
    });
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-brand-50">
        {img ? (
          <Image
            src={img}
            alt={name}
            fill
            sizes="(max-width:768px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-brand-200">No image</div>
        )}
        <div className="absolute top-3 ltr:left-3 rtl:right-3 flex flex-col gap-1">
          {hasSale && (
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white">
              {t("sale")}
            </span>
          )}
          {soldOut && (
            <span className="rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-white">
              {t("out_of_stock")}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-1 font-bold text-ink transition hover:text-brand-600">
            {name}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-extrabold text-brand-700">
            {price(current, currency)}
          </span>
          {hasSale && (
            <span className="text-sm text-ink/40 line-through">
              {price(product.price, currency)}
            </span>
          )}
        </div>
        <button
          onClick={handleAdd}
          disabled={soldOut}
          className="mt-4 w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-ink/20"
        >
          {soldOut ? t("out_of_stock") : done ? t("added") : t("add_to_cart")}
        </button>
      </div>
    </div>
  );
}
