import AdminSidebar from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/lib/admin";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row" dir="rtl">
      <AdminSidebar email={user.email ?? ""} />
      <main className="flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
