"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/admin", label: "لوحة التحكم", en: "Dashboard", icon: "📊", exact: true },
  { href: "/admin/orders", label: "الطلبيات", en: "Orders", icon: "📦" },
  { href: "/admin/products", label: "المنتجات", en: "Products", icon: "🛍️" },
  { href: "/admin/categories", label: "الأقسام", en: "Categories", icon: "🗂️" },
  { href: "/admin/settings", label: "الإعدادات", en: "Settings", icon: "⚙️" },
];

export default function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const Links = (
    <nav className="flex flex-col gap-1">
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
            active(n.href, n.exact)
              ? "bg-brand-600 text-white"
              : "text-ink/70 hover:bg-brand-50"
          }`}
        >
          <span>{n.icon}</span>
          <span>{n.label}</span>
          <span className="ms-auto text-[10px] opacity-60">{n.en}</span>
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* mobile topbar */}
      <div className="flex items-center justify-between border-b border-brand-100 bg-white px-4 py-3 lg:hidden">
        <button onClick={() => setOpen((v) => !v)} className="text-brand-700">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="font-extrabold text-brand-800">لوحة التحكم</span>
        <button onClick={signOut} className="text-sm font-semibold text-brand-600">خروج</button>
      </div>
      {open && (
        <div className="border-b border-brand-100 bg-white p-3 lg:hidden">{Links}</div>
      )}

      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-brand-100 bg-white p-4 lg:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white">✦</span>
          <div>
            <div className="font-extrabold text-brand-800">لمسة أناقة</div>
            <div className="text-[11px] text-ink/50">Admin Panel</div>
          </div>
        </div>
        {Links}
        <div className="mt-auto space-y-1 border-t border-brand-100 pt-3">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink/70 hover:bg-brand-50">
            <span>🏬</span> زيارة المتجر
          </Link>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">
            <span>🚪</span> تسجيل خروج
          </button>
          <div className="truncate px-3 pt-2 text-[11px] text-ink/40">{email}</div>
        </div>
      </aside>
    </>
  );
}
