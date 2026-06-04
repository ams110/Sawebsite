"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";
import { createClient } from "@/lib/supabase/client";
import { statusKey, type Dict } from "@/lib/i18n";

type TrackResult = {
  found: boolean;
  order_number?: string;
  status?: string;
  payment_method?: string;
  payment_status?: string;
  customer_name?: string;
  subtotal?: number;
  shipping?: number;
  total?: number;
  currency_symbol?: string;
  created_at?: string;
  items?: { name_ar: string; name_en: string; quantity: number; unit_price: number; image_url: string }[];
  events?: { status: string; note: string; created_at: string }[];
};

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function TrackView({ initialOrder = "" }: { initialOrder?: string }) {
  const { t, L, price, locale } = useI18n();
  const [orderNo, setOrderNo] = useState(initialOrder);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [searched, setSearched] = useState(false);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!orderNo.trim() || !phone.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const supabase = createClient();
      const { data } = await supabase.rpc("track_order", {
        p_order_number: orderNo.trim(),
        p_phone: phone.trim(),
      });
      setResult(data as TrackResult);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) setOrderNo(initialOrder);
  }, [initialOrder]);

  const field =
    "w-full rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

  const currentStep = result?.status ? STEPS.indexOf(result.status) : -1;
  const cancelled = result?.status === "cancelled";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-brand-800 md:text-3xl">{t("track_title")}</h1>
        <p className="mt-2 text-ink/60">{t("track_sub")}</p>
      </div>

      <form onSubmit={search} className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input className={field} placeholder={t("order_number")} value={orderNo} onChange={(e) => setOrderNo(e.target.value)} />
        <input className={field} placeholder={t("phone")} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
        <button type="submit" disabled={loading} className="rounded-xl bg-brand-600 px-6 py-3 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60">
          {loading ? "…" : t("track_btn")}
        </button>
      </form>

      {searched && !loading && result && !result.found && (
        <div className="mt-8 rounded-2xl border border-dashed border-brand-200 py-10 text-center text-ink/60">
          {t("track_not_found")}
        </div>
      )}

      {result?.found && (
        <div className="mt-8 space-y-6">
          {/* header */}
          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-sm text-ink/50">{t("order_number")}</span>
                <div className="text-xl font-extrabold text-brand-700">{result.order_number}</div>
              </div>
              <div className="text-end">
                <span className={`rounded-full px-3 py-1 text-sm font-bold ${cancelled ? "bg-red-100 text-red-600" : "bg-brand-100 text-brand-700"}`}>
                  {t(statusKey(result.status!) as keyof Dict)}
                </span>
                <div className="mt-1 text-xs text-ink/50">
                  {result.payment_method === "cod" ? t("cod") : t("card")} ·{" "}
                  {result.payment_status === "paid" ? t("paid") : t("unpaid")}
                </div>
              </div>
            </div>
          </div>

          {/* progress */}
          {!cancelled && (
            <div className="rounded-2xl border border-brand-100 bg-white p-5">
              <div className="flex items-center justify-between">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex flex-1 flex-col items-center text-center">
                    <div className="flex w-full items-center">
                      {i > 0 && (
                        <div className={`h-1 flex-1 ${i <= currentStep ? "bg-brand-500" : "bg-brand-100"}`} />
                      )}
                      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${i <= currentStep ? "bg-brand-600 text-white" : "bg-brand-100 text-brand-400"}`}>
                        {i < currentStep ? "✓" : i + 1}
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className={`h-1 flex-1 ${i < currentStep ? "bg-brand-500" : "bg-brand-100"}`} />
                      )}
                    </div>
                    <span className="mt-2 text-[11px] font-semibold text-ink/60">
                      {t(`status_${s}` as keyof Dict)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* items */}
          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <h3 className="mb-3 font-bold text-brand-800">{t("order_summary")}</h3>
            <div className="space-y-2">
              {result.items?.map((it, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{locale === "ar" ? it.name_ar : it.name_en} × {it.quantity}</span>
                  <span className="font-semibold">{price(it.unit_price * it.quantity, result.currency_symbol!)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-brand-100 pt-2 font-bold text-brand-700">
                <span>{t("total")}</span>
                <span>{price(result.total!, result.currency_symbol!)}</span>
              </div>
            </div>
          </div>

          {/* timeline */}
          {result.events && result.events.length > 0 && (
            <div className="rounded-2xl border border-brand-100 bg-white p-5">
              <ol className="space-y-4">
                {[...result.events].reverse().map((ev, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />
                    <div>
                      <div className="font-semibold text-ink">{t(`status_${ev.status}` as keyof Dict)}</div>
                      {ev.note && <div className="text-sm text-ink/50">{ev.note}</div>}
                      <div className="text-xs text-ink/40">
                        {new Date(ev.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
