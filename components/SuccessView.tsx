"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "./I18nProvider";

export default function SuccessView({
  order,
  sessionId,
}: {
  order: string;
  sessionId?: string;
}) {
  const { t } = useI18n();
  const [verifying, setVerifying] = useState(!!sessionId);

  useEffect(() => {
    if (!sessionId) return;
    fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    }).finally(() => setVerifying(false));
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-green-100 text-4xl">
        ✓
      </div>
      <h1 className="text-2xl font-extrabold text-brand-800">
        {t("order_success_title")}
      </h1>
      <p className="mt-3 text-ink/60">{t("order_success_sub")}</p>
      <div className="mx-auto mt-3 inline-block rounded-xl bg-brand-50 px-6 py-3 text-2xl font-extrabold tracking-wider text-brand-700">
        {order}
      </div>
      {verifying && (
        <p className="mt-3 text-sm text-ink/50">{t("processing")}</p>
      )}
      <p className="mt-4 text-sm text-ink/60">{t("order_success_hint")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/track?order=${order}`}
          className="rounded-full bg-brand-600 px-7 py-3 font-bold text-white transition hover:bg-brand-700"
        >
          {t("track_order")}
        </Link>
        <Link
          href="/products"
          className="rounded-full border-2 border-brand-200 px-7 py-3 font-bold text-brand-700 transition hover:bg-brand-50"
        >
          {t("continue_shopping")}
        </Link>
      </div>
    </div>
  );
}
