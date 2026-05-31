import apiClient from './api';
import { User, UserRole } from '../store/authStore';

export const authService = {
  login: async (emailOrPhone: string, role: UserRole): Promise<{ user: User; token: string }> => {
    try {
      const response = await apiClient.post('/auth/login', { emailOrPhone, role });
      return response.data;
    } catch (error) {
      console.warn('Backend Auth service unavailable, falling back to mock login flow.');
      // Mock successful login response matching Zustand's state
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (emailOrPhone) {
            resolve({
              user: {
                id: 'user_' + Date.now(),
                name: emailOrPhone.split('@')[0] || 'Demo User',
                email: emailOrPhone.includes('@') ? emailOrPhone : `${emailOrPhone}@ayan.com`,
                phone: !emailOrPhone.includes('@') ? emailOrPhone : '1234567890',
                role: role,
                avatar: `https://images.unsplash.com/photo-${role === 'admin' ? '1570295999919-56ceb5ecca61' : '1535713875002-d1d0cf377fde'}?auto=format&fit=crop&w=300&q=80`,
              },
              token: 'mock_jwt_token_' + Date.now(),
            });
          } else {
            reject(new Error('Invalid email or phone number.'));
          }
        }, 500);
      });
    }
  },

  register: async (name: string, email: string, phone: string, role: UserRole): Promise<{ success: boolean }> => {
    try {
      const response = await apiClient.post('/auth/register', { name, email, phone, role });
      return response.data;
    } catch (error) {
      console.warn('Backend Auth service unavailable, falling back to mock registration flow.');
      return { success: true };
    }
  },

  updateProfile: async (userId: string, updatedFields: Partial<User>): Promise<User> => {
    try {
      const response = await apiClient.put(`/auth/profile/${userId}`, updatedFields);
      return response.data;
    } catch (error) {
      console.warn('Backend Auth service unavailable, updated profile locally.');
      return {
        id: userId,
        name: updatedFields.name || 'Updated User',
        email: updatedFields.email || 'updated@demo.com',
        phone: updatedFields.phone || '1234567890',
        role: updatedFields.role || 'buyer',
        ...updatedFields
      } as User;
    }
  }
};
