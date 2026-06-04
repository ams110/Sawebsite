import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCategories, getSettings } from "@/lib/data";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, categories] = await Promise.all([
    getSettings(),
    getCategories(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
