/**
 * Cart Store using Zustand
 * 
 * Manages the shopping cart state for POS operations.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type Product, type CartItem } from "@/types";
import { generateId } from "@/lib/utils";

interface CartStore {
  // State
  items: CartItem[];
  customerId?: string;
  discountCode?: string;
  discountAmount: number;
  notes?: string;

  // Computed
  itemCount: number;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;

  // Actions
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setCustomer: (customerId?: string) => void;
  setDiscount: (code: string | undefined, amount: number) => void;
  setNotes: (notes?: string) => void;
  applyDiscount: (code: string) => { success: boolean; error?: string };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      discountAmount: 0,
      itemCount: 0,
      subtotal: 0,
      taxAmount: 0,
      totalAmount: 0,

      // Add item to cart
      addItem: (product, quantity = 1) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) =>
              item.productId === product.id &&
              item.variantId === undefined // Simple version without variants
          );

          if (existingItem) {
            // Update quantity of existing item
            return {
              items: state.items.map((item) =>
                item.id === existingItem.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          } else {
            // Add new item
            const taxAmount = (product.sellingPrice * quantity * (product.taxRate ?? 0)) / 100;
            const subtotal = product.sellingPrice * quantity;
            const newItem: CartItem = {
              id: generateId("cart-"),
              productId: product.id,
              product,
              quantity,
              unitPrice: product.sellingPrice,
              discountAmount: 0,
              taxRate: product.taxRate ?? 0,
              subtotal,
              total: subtotal + taxAmount,
            };
            return {
              items: [...state.items, newItem],
            };
          }
        });
      },

      // Remove item from cart
      removeItem: (itemId: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
        }));
      },

      // Update item quantity
      updateQuantity: (itemId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) => {
            if (item.id === itemId) {
              const taxAmount =
                (item.unitPrice * quantity * item.taxRate) / 100;
              const subtotal = item.unitPrice * quantity;
              return {
                ...item,
                quantity,
                subtotal,
                total: subtotal + taxAmount,
              };
            }
            return item;
          }),
        }));
      },

      // Clear cart
      clearCart: () => {
        set({
          items: [],
          customerId: undefined,
          discountCode: undefined,
          discountAmount: 0,
          notes: undefined,
        });
      },

      // Set customer
      setCustomer: (customerId?: string) => {
        set({ customerId });
      },

      // Set discount
      setDiscount: (code: string | undefined, amount: number) => {
        set({ discountCode: code, discountAmount: amount });
      },

      // Set notes
      setNotes: (notes?: string) => {
        set({ notes });
      },

      // Apply discount code (mock implementation)
      applyDiscount: (code: string) => {
        // Mock discount codes
        const discountCodes: Record<string, number> = {
          SAVE10: 0.1, // 10%
          SAVE20: 0.2, // 20%
          FLAT50: 50000, // 50k flat discount
        };

        const discount = discountCodes[code.toUpperCase()];
        if (!discount) {
          return { success: false, error: "Invalid discount code" };
        }

        const { subtotal } = get();
        const amount =
          typeof discount === "number"
            ? discount < 1
              ? subtotal * discount // Percentage
              : discount // Flat amount
            : 0;

        set({ discountCode: code, discountAmount: amount });
        return { success: true };
      },
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({
        items: state.items,
        customerId: state.customerId,
        discountCode: state.discountCode,
        discountAmount: state.discountAmount,
        notes: state.notes,
      }),
    }
  )
);

// Hook with computed values
export function useCart() {
  const store = useCartStore();

  // Compute values
  const itemCount = store.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = store.items.reduce((sum, item) => sum + item.subtotal, 0);
  const taxAmount = store.items.reduce(
    (sum, item) => sum + (item.subtotal * item.taxRate) / 100,
    0
  );
  const totalAmount = subtotal + taxAmount - store.discountAmount;

  return {
    ...store,
    itemCount,
    subtotal,
    taxAmount,
    totalAmount,
  };
}
