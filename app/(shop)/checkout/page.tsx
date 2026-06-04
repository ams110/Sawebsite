import CheckoutView from "@/components/CheckoutView";
import { getSettings } from "@/lib/data";

export default async function CheckoutPage() {
  const settings = await getSettings();
  return <CheckoutView settings={settings} />;
}
