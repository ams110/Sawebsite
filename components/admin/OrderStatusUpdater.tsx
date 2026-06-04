"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const OPTIONS = [
  { key: "pending", label: "قيد المراجعة" },
  { key: "confirmed", label: "تم التأكيد" },
  { key: "processing", label: "قيد التجهيز" },
  { key: "shipped", label: "تم الشحن" },
  { key: "delivered", label: "تم التوصيل" },
  { key: "cancelled", label: "ملغي" },
];

export default function OrderStatusUpdater({
  orderId,
  current,
}: {
  orderId: string;
  current: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const save = async () => {
    setSaving(true);
    setDone(false);
    const supabase = createClient();
    const { error } = await supabase.rpc("admin_update_order_status", {
      p_order_id: orderId,
      p_status: status,
      p_note: note,
    });
    setSaving(false);
    if (!error) {
      setDone(true);
      setNote("");
      router.refresh();
      setTimeout(() => setDone(false), 1500);
    }
  };

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5">
      <h3 className="mb-3 font-bold text-brand-800">تحديث حالة الطلب</h3>
      <div className="space-y-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500"
        >
          {OPTIONS.map((o) => (
            <option key={o.key} value={o.key}>{o.label}</option>
          ))}
        </select>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="ملاحظة (اختياري) — تظهر للزبون في صفحة التتبع"
          className="w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500"
        />
        <button
          onClick={save}
          disabled={saving}
          className="w-full rounded-xl bg-brand-600 py-2.5 font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? "جارٍ الحفظ..." : done ? "تم الحفظ ✓" : "حفظ التحديث"}
        </button>
      </div>
    </div>
  );
}
