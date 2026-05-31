import { create } from 'zustand';
import { Product, MOCK_PRODUCTS } from '../constants/mockData';

interface ProductState {
  products: Product[];
  filteredProducts: Product[];
  selectedProduct: Product | null;
  searchQuery: string;
  selectedCategory: string;
  selectedBrand: string;
  priceRange: [number, number];
  selectedRating: number | null;
  sortBy: 'featured' | 'priceAsc' | 'priceDesc' | 'rating';
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchProducts: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedBrand: (brand: string) => void;
  setPriceRange: (range: [number, number]) => void;
  setSelectedRating: (rating: number | null) => void;
  setSortBy: (sort: 'featured' | 'priceAsc' | 'priceDesc' | 'rating') => void;
  applyFilters: () => void;
  resetFilters: () => void;
  
  // Product details
  selectProduct: (id: string) => void;
  addReview: (productId: string, userName: string, rating: number, comment: string) => void;

  // Admin CRUD Actions
  addProduct: (product: Omit<Product, 'id' | 'reviews' | 'rating' | 'reviewsCount'>) => void;
  editProduct: (id: string, updatedProduct: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: MOCK_PRODUCTS,
  filteredProducts: MOCK_PRODUCTS,
  selectedProduct: null,
  searchQuery: '',
  selectedCategory: 'all',
  selectedBrand: 'all',
  priceRange: [0, 3000],
  selectedRating: null,
  sortBy: 'featured',
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      // In real application, this would fetch from Axios service.
      // We simulate API delay.
      await new Promise((resolve) => setTimeout(resolve, 500));
      set({ isLoading: false });
      get().applyFilters();
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Failed to load products' });
    }
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().applyFilters();
  },

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
    get().applyFilters();
  },

  setSelectedBrand: (brand) => {
    set({ selectedBrand: brand });
    get().applyFilters();
  },

  setPriceRange: (range) => {
    set({ priceRange: range });
    get().applyFilters();
  },

  setSelectedRating: (rating) => {
    set({ selectedRating: rating });
    get().applyFilters();
  },

  setSortBy: (sort) => {
    set({ sortBy: sort });
    get().applyFilters();
  },

  applyFilters: () => {
    const { products, searchQuery, selectedCategory, selectedBrand, priceRange, selectedRating, sortBy } = get();
    
    let result = [...products];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Brand filter
    if (selectedBrand && selectedBrand !== 'all') {
      result = result.filter((p) => p.brand === selectedBrand);
    }

    // Price filter
    result = result.filter((p) => {
      const actualPrice = p.discountPrice || p.price;
      return actualPrice >= priceRange[0] && actualPrice <= priceRange[1];
    });

    // Rating filter
    if (selectedRating !== null) {
      result = result.filter((p) => p.rating >= selectedRating);
    }

    // Sorting
    if (sortBy === 'featured') {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    } else if (sortBy === 'priceAsc') {
      result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    } else if (sortBy === 'priceDesc') {
      result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    set({ filteredProducts: result });
  },

  resetFilters: () => {
    set({
      searchQuery: '',
      selectedCategory: 'all',
      selectedBrand: 'all',
      priceRange: [0, 3000],
      selectedRating: null,
      sortBy: 'featured',
    });
    get().applyFilters();
  },

  selectProduct: (id) => {
    const product = get().products.find((p) => p.id === id) || null;
    set({ selectedProduct: product });
  },

  addReview: (productId, userName, rating, comment) => {
    set((state) => {
      const updatedProducts = state.products.map((p) => {
        if (p.id !== productId) return p;

        const newReview = {
          id: 'rev_' + Date.now(),
          userName,
          rating,
          comment,
          date: new Date().toISOString().split('T')[0],
        };

        const reviews = [newReview, ...p.reviews];
        const avgRating = parseFloat(
          (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        );

        return {
          ...p,
          reviews,
          reviewsCount: reviews.length,
          rating: avgRating,
        };
      });

      // Update selected product reference as well
      const updatedSelected = state.selectedProduct?.id === productId
        ? updatedProducts.find((p) => p.id === productId) || null
        : state.selectedProduct;

      return {
        products: updatedProducts,
        selectedProduct: updatedSelected,
      };
    });
    get().applyFilters();
  },

  addProduct: (productData) => {
    const newProduct: Product = {
      ...productData,
      id: 'prod_' + Date.now(),
      rating: 0,
      reviewsCount: 0,
      reviews: [],
    };
    set((state) => ({
      products: [newProduct, ...state.products],
    }));
    get().applyFilters();
  },

  editProduct: (id, updatedFields) => {
    set((state) => {
      const updatedProducts = state.products.map((p) =>
        p.id === id ? { ...p, ...updatedFields } : p
      );
      
      const updatedSelected = state.selectedProduct?.id === id
        ? { ...state.selectedProduct, ...updatedFields }
        : state.selectedProduct;

      return {
        products: updatedProducts,
        selectedProduct: updatedSelected,
      };
    });
    get().applyFilters();
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
      selectedProduct: state.selectedProduct?.id === id ? null : state.selectedProduct,
    }));
    get().applyFilters();
  },
}));
