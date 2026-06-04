import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import OrderStatusUpdater from "@/components/admin/OrderStatusUpdater";
import type { Order, OrderItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUS_AR: Record<string, string> = {
  pending: "قيد المراجعة", confirmed: "تم التأكيد", processing: "قيد التجهيز",
  shipped: "تم الشحن", delivered: "تم التوصيل", cancelled: "ملغي",
};

export default async function OrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: order } = await supabase.from("store_orders").select("*").eq("id", id).single();
  if (!order) notFound();
  const o = order as Order;

  const { data: itemsData } = await supabase.from("store_order_items").select("*").eq("order_id", id);
  const items = (itemsData ?? []) as OrderItem[];

  const { data: eventsData } = await supabase
    .from("store_order_events").select("*").eq("order_id", id).order("created_at", { ascending: false });
  const events = (eventsData ?? []) as { id: string; status: string; note: string; created_at: string }[];

  const cur = o.currency_symbol || "₪";
  const money = (n: number) => formatPrice(Number(n || 0), cur, "ar");
  const profit = Number(o.total) - Number(o.shipping) - Number(o.total_cost);

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/orders" className="text-sm font-semibold text-brand-600">→ كل الطلبيات</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-brand-800">طلب {o.order_number}</h1>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-700">{STATUS_AR[o.status]}</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* items */}
          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <h3 className="mb-3 font-bold text-brand-800">المنتجات</h3>
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between text-sm">
                  <span>{it.name_ar} × {it.quantity}</span>
                  <span className="font-semibold">{money(it.unit_price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 border-t border-brand-100 pt-3 text-sm">
              <div className="flex justify-between"><span className="text-ink/60">المجموع الفرعي</span><span>{money(o.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-ink/60">الشحن</span><span>{money(o.shipping)}</span></div>
              <div className="flex justify-between text-base font-bold text-brand-700"><span>الإجمالي</span><span>{money(o.total)}</span></div>
              <div className="flex justify-between text-emerald-600"><span>التكلفة</span><span>{money(o.total_cost)}</span></div>
              <div className="flex justify-between font-bold text-emerald-700"><span>الربح الصافي</span><span>{money(profit)}</span></div>
            </div>
          </div>

          {/* customer */}
          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <h3 className="mb-3 font-bold text-brand-800">بيانات الزبون</h3>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <div><span className="text-ink/50">الاسم: </span>{o.customer_name}</div>
              <div><span className="text-ink/50">الهاتف: </span><span dir="ltr">{o.customer_phone}</span></div>
              {o.customer_email && <div><span className="text-ink/50">الإيميل: </span>{o.customer_email}</div>}
              {o.city && <div><span className="text-ink/50">المدينة: </span>{o.city}</div>}
              <div className="sm:col-span-2"><span className="text-ink/50">العنوان: </span>{o.address}</div>
              {o.notes && <div className="sm:col-span-2"><span className="text-ink/50">ملاحظات: </span>{o.notes}</div>}
              <div><span className="text-ink/50">الدفع: </span>{o.payment_method === "cod" ? "عند الاستلام" : "بطاقة"} ({o.payment_status === "paid" ? "مدفوع" : "غير مدفوع"})</div>
            </div>
          </div>

          {/* timeline */}
          <div className="rounded-2xl border border-brand-100 bg-white p-5">
            <h3 className="mb-3 font-bold text-brand-800">سجل الحالة</h3>
            <ol className="space-y-3">
              {events.map((ev) => (
                <li key={ev.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                  <div>
                    <span className="font-semibold">{STATUS_AR[ev.status]}</span>
                    {ev.note && <span className="text-ink/60"> — {ev.note}</span>}
                    <div className="text-xs text-ink/40">{new Date(ev.created_at).toLocaleString("ar-EG")}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="h-fit lg:sticky lg:top-6">
          <OrderStatusUpdater orderId={o.id} current={o.status} />
        </div>
      </div>
    </div>
  );
}
