import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

type Stats = {
  orders_total: number;
  orders_pending: number;
  orders_delivered: number;
  revenue: number;
  cost: number;
  profit: number;
  products_total: number;
  low_stock: number;
  revenue_30d: number;
  profit_30d: number;
};

const STATUS_AR: Record<string, string> = {
  pending: "قيد المراجعة",
  confirmed: "تم التأكيد",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

export default async function AdminDashboard() {
  const { supabase } = await requireAdmin();
  const { data: stats } = await supabase.rpc("admin_stats");
  const s = (stats ?? {}) as Stats;

  const { data: settings } = await supabase
    .from("store_settings")
    .select("currency_symbol")
    .eq("id", 1)
    .single();
  const cur = settings?.currency_symbol ?? "₪";
  const money = (n: number) => formatPrice(Number(n || 0), cur, "ar");

  const { data: recent } = await supabase
    .from("store_orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(8);
  const recentOrders = (recent ?? []) as Order[];

  const cards = [
    { label: "إجمالي الأرباح", value: money(s.profit), sub: `آخر ٣٠ يوم: ${money(s.profit_30d)}`, color: "from-brand-500 to-brand-700", icon: "💰" },
    { label: "إجمالي المبيعات", value: money(s.revenue), sub: `آخر ٣٠ يوم: ${money(s.revenue_30d)}`, color: "from-emerald-500 to-emerald-700", icon: "📈" },
    { label: "الطلبيات", value: String(s.orders_total ?? 0), sub: `${s.orders_pending ?? 0} قيد التنفيذ`, color: "from-amber-500 to-amber-600", icon: "📦" },
    { label: "المنتجات", value: String(s.products_total ?? 0), sub: `${s.low_stock ?? 0} مخزون منخفض`, color: "from-sky-500 to-sky-700", icon: "🛍️" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">نظرة عامة</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-2xl bg-gradient-to-br ${c.color} p-5 text-white shadow-sm`}>
            <div className="flex items-center justify-between">
              <span className="text-sm opacity-90">{c.label}</span>
              <span className="text-2xl">{c.icon}</span>
            </div>
            <div className="mt-2 text-2xl font-extrabold">{c.value}</div>
            <div className="mt-1 text-xs opacity-80">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-brand-100 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-extrabold text-brand-800">أحدث الطلبيات</h2>
          <Link href="/admin/orders" className="text-sm font-bold text-brand-600">عرض الكل</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="py-8 text-center text-ink/50">لا توجد طلبيات بعد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-100 text-ink/50">
                  <th className="p-2 text-start">رقم الطلب</th>
                  <th className="p-2 text-start">الزبون</th>
                  <th className="p-2 text-start">الإجمالي</th>
                  <th className="p-2 text-start">الحالة</th>
                  <th className="p-2 text-start">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-brand-50 hover:bg-brand-50/50">
                    <td className="p-2">
                      <Link href={`/admin/orders/${o.id}`} className="font-bold text-brand-600">{o.order_number}</Link>
                    </td>
                    <td className="p-2">{o.customer_name}</td>
                    <td className="p-2 font-semibold">{money(o.total)}</td>
                    <td className="p-2">
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                        {STATUS_AR[o.status]}
                      </span>
                    </td>
                    <td className="p-2 text-ink/50">{new Date(o.created_at).toLocaleDateString("ar-EG")}</td>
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
