import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  style,
  textStyle,
}) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const getColors = () => {
    switch (variant) {
      case 'success':
        return { bg: isDarkMode ? 'rgba(52, 211, 153, 0.15)' : '#D1FAE5', text: theme.success };
      case 'warning':
        return { bg: isDarkMode ? 'rgba(251, 191, 36, 0.15)' : '#FEF3C7', text: theme.warning };
      case 'danger':
        return { bg: isDarkMode ? 'rgba(248, 113, 113, 0.15)' : '#FEE2E2', text: theme.danger };
      case 'info':
        return { bg: isDarkMode ? 'rgba(96, 165, 250, 0.15)' : '#DBEAFE', text: theme.info };
      case 'secondary':
        return { bg: isDarkMode ? '#1E293B' : '#E2E8F0', text: theme.textSecondary };
      default:
        return { bg: isDarkMode ? 'rgba(59, 130, 246, 0.15)' : '#DBEAFE', text: theme.primary };
    }
  };

  const colors = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.text, { color: colors.text }, textStyle]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});

export default Badge;
