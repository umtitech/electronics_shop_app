import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../constants/mockData';

interface WishlistState {
  wishlist: Product[];
  
  // Actions
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: [],

      toggleWishlist: (product) => {
        set((state) => {
          const exists = state.wishlist.some((item) => item.id === product.id);
          if (exists) {
            return { wishlist: state.wishlist.filter((item) => item.id !== product.id) };
          } else {
            return { wishlist: [...state.wishlist, product] };
          }
        });
      },

      isInWishlist: (productId) => {
        return get().wishlist.some((item) => item.id === productId);
      },

      clearWishlist: () => {
        set({ wishlist: [] });
      },
    }),
    {
      name: 'ayan-wishlist-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
