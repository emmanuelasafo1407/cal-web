import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  productId?: string;
  title: string;
  price: number;
  quantity: number;
  stockQuantity?: number;
  imageUrl?: string;
  type?: string;
  customOptions?: Record<string, unknown>;
  customData?: Record<string, unknown>;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number, maxStock?: number) => void;
  syncStock: (stockMap: Record<string, number>) => void;
  clearCart: () => void;
}

export const useCart = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (newItem) =>
        set((state) => {
          const maxStock = newItem.stockQuantity;
          const existingIndex = state.items.findIndex(
            (i) =>
              (i.productId || i.id) === (newItem.productId || newItem.id) &&
              JSON.stringify(i.customOptions || i.customData) ===
                JSON.stringify(newItem.customOptions || newItem.customData)
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            const currentItem = updated[existingIndex];
            const itemMax = maxStock ?? currentItem.stockQuantity;
            const targetQty = currentItem.quantity + newItem.quantity;
            currentItem.quantity =
              itemMax !== undefined && itemMax > 0
                ? Math.min(targetQty, itemMax)
                : targetQty;
            if (maxStock !== undefined) {
              currentItem.stockQuantity = maxStock;
            }
            return { items: updated };
          }

          // New item - ensure initial quantity does not exceed available stock
          const initialQty =
            maxStock !== undefined && maxStock > 0
              ? Math.min(newItem.quantity, maxStock)
              : newItem.quantity;

          return { items: [...state.items, { ...newItem, quantity: initialQty }] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      updateQuantity: (id, quantity, maxStock) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) => {
                  if (item.id !== id) return item;
                  const effectiveMax = maxStock ?? item.stockQuantity;
                  const finalQty =
                    effectiveMax !== undefined && effectiveMax > 0
                      ? Math.min(quantity, effectiveMax)
                      : quantity;
                  return { ...item, quantity: finalQty };
                }),
        })),
      syncStock: (stockMap) =>
        set((state) => ({
          items: state.items.map((item) => {
            const pId = item.productId || item.id;
            if (stockMap[pId] !== undefined) {
              const liveStock = stockMap[pId];
              return {
                ...item,
                stockQuantity: liveStock,
                quantity: liveStock > 0 ? Math.min(item.quantity, liveStock) : item.quantity,
              };
            }
            return item;
          }),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "cal-cart-storage",
    }
  )
);