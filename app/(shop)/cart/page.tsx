import CartView from "@/components/CartView";
import { getSettings } from "@/lib/data";

export default async function CartPage() {
  const settings = await getSettings();
  return <CartView settings={settings} />;
}
