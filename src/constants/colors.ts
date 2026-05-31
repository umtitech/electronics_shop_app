export const COLORS = {
  light: {
    background: '#F8FAFC',
    card: '#FFFFFF',
    text: '#0F172A',
    textSecondary: '#64748B',
    primary: '#3B82F6', // Vibrant Blue
    primaryLight: '#DBEAFE',
    secondary: '#10B981', // Emerald Green
    accent: '#8B5CF6', // Purple
    border: '#E2E8F0',
    notification: '#EF4444',
    star: '#F59E0B',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',
    overlay: 'rgba(0, 0, 0, 0.4)',
  },
  dark: {
    background: '#090D16', // Ultra dark background
    card: '#151C2C', // Glass-like card color
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    primary: '#3B82F6', // Neon Blue
    primaryLight: '#1E293B',
    secondary: '#34D399', // Bright emerald
    accent: '#A78BFA', // Violet
    border: '#1E293B',
    notification: '#F87171',
    star: '#FBBF24',
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
    info: '#60A5FA',
    overlay: 'rgba(0, 0, 0, 0.7)',
  }
};

export const GRADIENTS = {
  primary: ['#3B82F6', '#8B5CF6'] as const, // Blue to Purple
  secondary: ['#10B981', '#059669'] as const, // Emerald gradient
  darkCard: ['#151C2C', '#0E1420'] as const,
  lightCard: ['#FFFFFF', '#F8FAFC'] as const,
  accent: ['#EC4899', '#8B5CF6'] as const, // Pink to Purple
  admin: ['#F59E0B', '#EF4444'] as const, // Gold to Red (Admin themed)
  glass: ['rgba(21, 28, 44, 0.8)', 'rgba(14, 20, 32, 0.9)'] as const,
};

export const SHADOWS = {
  light: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  dark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  }
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};
