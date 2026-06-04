"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "./I18nProvider";
import { useCart } from "./CartProvider";
import type { Product } from "@/lib/types";

export default function ProductDetail({
  product,
  currency,
}: {
  product: Product;
  currency: string;
}) {
  const { t, L, price } = useI18n();
  const { add } = useCart();
  const router = useRouter();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);

  const name = L(product, "name");
  const desc = L(product, "description");
  const hasSale = product.sale_price != null && product.sale_price < product.price;
  const current = hasSale ? product.sale_price! : product.price;
  const soldOut = product.stock <= 0;
  const images = product.images?.length ? product.images : [""];

  const doAdd = () => {
    add(
      {
        product_id: product.id,
        slug: product.slug,
        name_ar: product.name_ar,
        name_en: product.name_en,
        price: current,
        image_url: images[0],
        stock: product.stock,
      },
      qty
    );
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };

  const buyNow = () => {
    doAdd();
    router.push("/cart");
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {/* gallery */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-brand-100 bg-brand-50">
          {images[active] ? (
            <Image src={images[active]} alt={name} fill priority className="object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-brand-200">No image</div>
          )}
          {hasSale && (
            <span className="absolute top-4 ltr:left-4 rtl:right-4 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
              {t("sale")}
            </span>
          )}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 ${
                  active === i ? "border-brand-600" : "border-transparent"
                }`}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* info */}
      <div>
        <h1 className="text-2xl font-extrabold text-brand-900 md:text-3xl">{name}</h1>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-3xl font-extrabold text-brand-700">
            {price(current, currency)}
          </span>
          {hasSale && (
            <span className="text-lg text-ink/40 line-through">
              {price(product.price, currency)}
            </span>
          )}
        </div>

        {product.sku && (
          <p className="mt-2 text-sm text-ink/50">SKU: {product.sku}</p>
        )}

        {desc && (
          <div className="mt-5">
            <h3 className="mb-1 font-bold text-brand-800">{t("description")}</h3>
            <p className="leading-relaxed text-ink/70">{desc}</p>
          </div>
        )}

        {!soldOut ? (
          <>
            <div className="mt-6 flex items-center gap-3">
              <span className="font-semibold text-ink/70">{t("quantity")}</span>
              <div className="flex items-center rounded-xl border border-brand-200">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-10 w-10 place-items-center text-lg font-bold text-brand-700"
                >
                  −
                </button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="grid h-10 w-10 place-items-center text-lg font-bold text-brand-700"
                >
                  +
                </button>
              </div>
              <span className="text-sm text-ink/50">
                {product.stock} {t("items")}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={doAdd}
                className="flex-1 rounded-xl border-2 border-brand-600 py-3 font-bold text-brand-700 transition hover:bg-brand-50"
              >
                {done ? t("added") : t("add_to_cart")}
              </button>
              <button
                onClick={buyNow}
                className="flex-1 rounded-xl bg-brand-600 py-3 font-bold text-white transition hover:bg-brand-700"
              >
                {t("buy_now")}
              </button>
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-xl bg-ink/5 py-4 text-center font-bold text-ink/60">
            {t("out_of_stock")}
          </div>
        )}

        <Link
          href="/products"
          className="mt-6 inline-block text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          ← {t("back_to_shop")}
        </Link>
      </div>
    </div>
  );
}
