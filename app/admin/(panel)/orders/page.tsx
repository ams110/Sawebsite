import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUSES = [
  { key: "all", label: "الكل" },
  { key: "pending", label: "قيد المراجعة" },
  { key: "confirmed", label: "تم التأكيد" },
  { key: "processing", label: "قيد التجهيز" },
  { key: "shipped", label: "تم الشحن" },
  { key: "delivered", label: "تم التوصيل" },
  { key: "cancelled", label: "ملغي" },
];
const STATUS_AR: Record<string, string> = Object.fromEntries(
  STATUSES.filter((s) => s.key !== "all").map((s) => [s.key, s.label])
);

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const status = sp.status ?? "all";

  let q = supabase.from("store_orders").select("*").order("created_at", { ascending: false });
  if (status !== "all") q = q.eq("status", status);
  const { data } = await q;
  const orders = (data ?? []) as Order[];

  const { data: settings } = await supabase.from("store_settings").select("currency_symbol").eq("id", 1).single();
  const cur = settings?.currency_symbol ?? "₪";

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">الطلبيات</h1>

      <div className="mb-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Link
            key={s.key}
            href={s.key === "all" ? "/admin/orders" : `/admin/orders?status=${s.key}`}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              status === s.key ? "bg-brand-600 text-white" : "bg-white text-ink/60 border border-brand-100 hover:bg-brand-50"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white">
        {orders.length === 0 ? (
          <p className="py-16 text-center text-ink/50">لا توجد طلبيات.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-ink/50">
                  <th className="p-3 text-start">رقم الطلب</th>
                  <th className="p-3 text-start">الزبون</th>
                  <th className="p-3 text-start">الهاتف</th>
                  <th className="p-3 text-start">الإجمالي</th>
                  <th className="p-3 text-start">الدفع</th>
                  <th className="p-3 text-start">الحالة</th>
                  <th className="p-3 text-start">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-brand-50 hover:bg-brand-50/50">
                    <td className="p-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-bold text-brand-600">{o.order_number}</Link>
                    </td>
                    <td className="p-3">{o.customer_name}</td>
                    <td className="p-3 text-ink/60" dir="ltr">{o.customer_phone}</td>
                    <td className="p-3 font-semibold">{formatPrice(o.total, cur, "ar")}</td>
                    <td className="p-3">
                      <span className="text-xs">
                        {o.payment_method === "cod" ? "عند الاستلام" : "بطاقة"}
                        {o.payment_status === "paid" ? " ✓" : ""}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                        {STATUS_AR[o.status]}
                      </span>
                    </td>
                    <td className="p-3 text-ink/50">{new Date(o.created_at).toLocaleDateString("ar-EG")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
