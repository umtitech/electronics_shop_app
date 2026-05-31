import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'buyer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  address?: {
    street: string;
    city: string;
    zipCode: string;
    country: string;
  };
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isDarkMode: boolean;
  registeredUsers: User[];
  token: string | null;
  
  // Actions
  login: (emailOrPhone: string, role: UserRole) => Promise<boolean>;
  register: (name: string, email: string, phone: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updatedUser: Partial<User>) => void;
  toggleTheme: () => void;
}

// Initial mock users list for testing
const INITIAL_USERS: User[] = [
  {
    id: 'user_1',
    name: 'Ayan Khan',
    email: 'buyer@ayan.com',
    phone: '1234567890',
    role: 'buyer',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
    address: {
      street: '123 Tech Avenue',
      city: 'Silicon Valley',
      zipCode: '94025',
      country: 'USA'
    }
  },
  {
    id: 'user_2',
    name: 'Admin Boss',
    email: 'admin@ayan.com',
    phone: '0987654321',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80'
  }
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      isDarkMode: true, // Default to dark mode for modern aesthetics
      registeredUsers: INITIAL_USERS,
      token: null,

      login: async (emailOrPhone, role) => {
        // Simple mock verification against local list
        return new Promise((resolve) => {
          setTimeout(() => {
            const users = useAuthStore.getState().registeredUsers;
            const match = users.find(
              (u) =>
                (u.email.toLowerCase() === emailOrPhone.toLowerCase() || u.phone === emailOrPhone) &&
                u.role === role
            );

            if (match) {
              set({
                isAuthenticated: true,
                user: match,
                token: 'mock_jwt_token_' + match.id,
              });
              resolve(true);
            } else {
              // Auto-fallback: if user registers a new one, it checks it.
              // Otherwise, we allow instant bypass login for development!
              // Let's create an auto-user if they typed a valid email to make demoing easier!
              const defaultName = emailOrPhone.split('@')[0] || 'Guest User';
              const newUser: User = {
                id: 'user_' + Date.now(),
                name: defaultName.charAt(0).toUpperCase() + defaultName.slice(1),
                email: emailOrPhone.includes('@') ? emailOrPhone : `${emailOrPhone}@demo.com`,
                phone: !emailOrPhone.includes('@') ? emailOrPhone : '1234567890',
                role: role,
                avatar: `https://images.unsplash.com/photo-${role === 'admin' ? '1570295999919-56ceb5ecca61' : '1535713875002-d1d0cf377fde'}?auto=format&fit=crop&w=300&q=80`,
                address: role === 'buyer' ? {
                  street: '456 Gadget Lane',
                  city: 'New York',
                  zipCode: '10001',
                  country: 'USA'
                } : undefined
              };

              set((state) => ({
                isAuthenticated: true,
                user: newUser,
                token: 'mock_jwt_token_' + newUser.id,
                registeredUsers: [...state.registeredUsers, newUser]
              }));
              resolve(true);
            }
          }, 800);
        });
      },

      register: async (name, email, phone, role) => {
        return new Promise((resolve) => {
          setTimeout(() => {
            const newUser: User = {
              id: 'user_' + Date.now(),
              name,
              email,
              phone,
              role,
              avatar: `https://images.unsplash.com/photo-${role === 'admin' ? '1570295999919-56ceb5ecca61' : '1535713875002-d1d0cf377fde'}?auto=format&fit=crop&w=300&q=80`,
              address: role === 'buyer' ? {
                street: 'Enter street',
                city: 'Enter city',
                zipCode: '00000',
                country: 'Enter country'
              } : undefined
            };

            set((state) => ({
              registeredUsers: [...state.registeredUsers, newUser]
            }));
            resolve(true);
          }, 800);
        });
      },

      logout: () => {
        set({ isAuthenticated: false, user: null, token: null });
      },

      updateProfile: (updatedUser) => {
        set((state) => {
          if (!state.user) return state;
          const newUser = { ...state.user, ...updatedUser };
          const updatedList = state.registeredUsers.map((u) =>
            u.id === state.user?.id ? newUser : u
          );
          return {
            user: newUser,
            registeredUsers: updatedList,
          };
        });
      },

      toggleTheme: () => {
        set((state) => ({ isDarkMode: !state.isDarkMode }));
      },
    }),
    {
      name: 'ayan-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        isDarkMode: state.isDarkMode,
        registeredUsers: state.registeredUsers,
        token: state.token,
      }),
    }
  )
);
