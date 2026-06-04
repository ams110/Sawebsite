import { requireAdmin } from "@/lib/admin";
import SettingsForm from "@/components/admin/SettingsForm";
import type { StoreSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminSettings() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("store_settings").select("*").eq("id", 1).single();

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-extrabold text-brand-800">الإعدادات</h1>
      <SettingsForm settings={data as StoreSettings} />
    </div>
  );
}
