export type Category = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  image_url: string;
  sort_order: number;
  active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  category_id: string | null;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  sale_price: number | null;
  cost: number;
  sku: string;
  stock: number;
  images: string[];
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at?: string;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  city: string;
  notes: string;
  status: OrderStatus;
  payment_method: "cod" | "card";
  payment_status: "unpaid" | "paid" | "refunded";
  subtotal: number;
  shipping: number;
  total: number;
  total_cost: number;
  currency_symbol: string;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  name_ar: string;
  name_en: string;
  unit_price: number;
  unit_cost: number;
  quantity: number;
  image_url: string;
};

export type StoreSettings = {
  id: number;
  store_name_ar: string;
  store_name_en: string;
  tagline_ar: string;
  tagline_en: string;
  currency_code: string;
  currency_symbol: string;
  shipping_flat: number;
  free_shipping_over: number | null;
  whatsapp: string;
  instagram: string;
  phone: string;
  email: string;
  address_ar: string;
  address_en: string;
  enable_cod: boolean;
  enable_card: boolean;
  hero_image_url: string;
};
