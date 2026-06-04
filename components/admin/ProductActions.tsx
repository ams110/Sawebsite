"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ProductActions({
  id,
  active,
}: {
  id: string;
  active: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    const supabase = createClient();
    await supabase.from("store_products").update({ active: !active }).eq("id", id);
    setBusy(false);
    router.refresh();
  };

  const del = async () => {
    if (!confirm("هل تريد حذف هذا المنتج نهائياً؟")) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("store_products").delete().eq("id", id);
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="flex gap-2">
      <button onClick={toggle} disabled={busy} className="rounded-lg border border-brand-200 px-2.5 py-1 text-xs font-bold text-brand-700 hover:bg-brand-50">
        {active ? "إخفاء" : "إظهار"}
      </button>
      <button onClick={del} disabled={busy} className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50">
        حذف
      </button>
    </div>
  );
}
