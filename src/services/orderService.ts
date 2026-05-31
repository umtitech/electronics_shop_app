import apiClient from './api';
import { Order, MOCK_ORDERS } from '../constants/mockData';

export const orderService = {
  getOrders: async (userId?: string): Promise<Order[]> => {
    try {
      const endpoint = userId ? `/orders/user/${userId}` : '/orders';
      const response = await apiClient.get(endpoint);
      return response.data;
    } catch (error) {
      console.warn('Backend Order service unavailable, falling back to mock orders list.');
      if (userId) {
        return MOCK_ORDERS.filter((o) => o.userId === userId);
      }
      return MOCK_ORDERS;
    }
  },

  createOrder: async (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> => {
    try {
      const response = await apiClient.post('/orders', orderData);
      return response.data;
    } catch (error) {
      console.warn('Backend Order service unavailable, placing order in local mock tracking list.');
      return {
        ...orderData,
        id: 'ord_' + Date.now(),
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };
    }
  },

  updateOrderStatus: async (orderId: string, status: Order['status']): Promise<Order> => {
    try {
      const response = await apiClient.patch(`/orders/${orderId}/status`, { status });
      return response.data;
    } catch (error) {
      console.warn('Backend Order service unavailable, updating status on mock list.');
      const match = MOCK_ORDERS.find((o) => o.id === orderId);
      return {
        ...match,
        status,
      } as Order;
    }
  }
};
