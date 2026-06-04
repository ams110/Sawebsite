"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  product_id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  price: number;
  image_url: string;
  quantity: number;
  stock: number;
};

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  setQty: (product_id: string, qty: number) => void;
  remove: (product_id: string) => void;
  clear: () => void;
  ready: boolean;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "sa_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add: Ctx["add"] = (item, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((p) => p.product_id === item.product_id);
      if (found) {
        return prev.map((p) =>
          p.product_id === item.product_id
            ? { ...p, quantity: Math.min(p.stock, p.quantity + qty) }
            : p
        );
      }
      return [...prev, { ...item, quantity: Math.min(item.stock, qty) }];
    });
  };

  const setQty: Ctx["setQty"] = (product_id, qty) => {
    setItems((prev) =>
      prev
        .map((p) =>
          p.product_id === product_id
            ? { ...p, quantity: Math.max(1, Math.min(p.stock, qty)) }
            : p
        )
        .filter((p) => p.quantity > 0)
    );
  };

  const remove: Ctx["remove"] = (product_id) =>
    setItems((prev) => prev.filter((p) => p.product_id !== product_id));

  const clear = () => setItems([]);

  const value = useMemo<Ctx>(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    return { items, count, subtotal, add, setQty, remove, clear, ready };
  }, [items, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
