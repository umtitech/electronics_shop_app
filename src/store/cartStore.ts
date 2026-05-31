import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../constants/mockData';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  
  // Actions
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Computations
  getTotals: () => {
    subtotal: number;
    shipping: number;
    tax: number;
    discount: number;
    total: number;
    itemCount: number;
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existingIndex = state.items.findIndex((item) => item.product.id === product.id);
          
          if (existingIndex > -1) {
            const updatedItems = [...state.items];
            const newQty = updatedItems[existingIndex].quantity + quantity;
            // Cap at product stock
            updatedItems[existingIndex].quantity = Math.min(newQty, product.stock);
            return { items: updatedItems };
          } else {
            return { items: [...state.items, { product, quantity: Math.min(quantity, product.stock) }] };
          }
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return { items: state.items.filter((item) => item.product.id !== productId) };
          }
          
          return {
            items: state.items.map((item) =>
              item.product.id === productId
                ? { ...item, quantity: Math.min(quantity, item.product.stock) }
                : item
            ),
          };
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      getTotals: () => {
        const { items } = get();
        let subtotal = 0;
        let discount = 0;
        let itemCount = 0;

        items.forEach((item) => {
          const itemPrice = item.product.price;
          const discountedPrice = item.product.discountPrice || itemPrice;
          subtotal += itemPrice * item.quantity;
          discount += (itemPrice - discountedPrice) * item.quantity;
          itemCount += item.quantity;
        });

        const shipping = subtotal > 500 || itemCount === 0 ? 0 : 25; // Free shipping above $500
        const tax = parseFloat(((subtotal - discount) * 0.08).toFixed(2)); // 8% sales tax
        const total = parseFloat((subtotal - discount + shipping + tax).toFixed(2));

        return {
          subtotal,
          shipping,
          tax,
          discount,
          total,
          itemCount,
        };
      },
    }),
    {
      name: 'ayan-cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
