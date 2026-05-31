import apiClient from './api';
import { Product, MOCK_PRODUCTS } from '../constants/mockData';

export const productService = {
  getProducts: async (): Promise<Product[]> => {
    try {
      const response = await apiClient.get('/products');
      return response.data;
    } catch (error) {
      console.warn('Backend Product service unavailable, falling back to mock product catalog.');
      return MOCK_PRODUCTS;
    }
  },

  getProductById: async (id: string): Promise<Product> => {
    try {
      const response = await apiClient.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      const match = MOCK_PRODUCTS.find((p) => p.id === id);
      if (match) return match;
      throw new Error('Product not found');
    }
  },

  addProduct: async (product: Omit<Product, 'id' | 'reviews' | 'rating' | 'reviewsCount'>): Promise<Product> => {
    try {
      const response = await apiClient.post('/products', product);
      return response.data;
    } catch (error) {
      console.warn('Backend Product service unavailable, returning mock new product.');
      return {
        ...product,
        id: 'prod_' + Date.now(),
        rating: 0,
        reviewsCount: 0,
        reviews: [],
      };
    }
  },

  editProduct: async (id: string, updatedFields: Partial<Product>): Promise<Product> => {
    try {
      const response = await apiClient.put(`/products/${id}`, updatedFields);
      return response.data;
    } catch (error) {
      console.warn('Backend Product service unavailable, returning mock edited product.');
      const match = MOCK_PRODUCTS.find((p) => p.id === id);
      return {
        ...match,
        ...updatedFields,
      } as Product;
    }
  },

  deleteProduct: async (id: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/products/${id}`);
      return true;
    } catch (error) {
      console.warn('Backend Product service unavailable, returning mock deletion status.');
      return true;
    }
  },

  submitReview: async (productId: string, userName: string, rating: number, comment: string): Promise<any> => {
    try {
      const response = await apiClient.post(`/products/${productId}/reviews`, { userName, rating, comment });
      return response.data;
    } catch (error) {
      console.warn('Backend Review submission unavailable, logging review locally.');
      return { success: true };
    }
  }
};
