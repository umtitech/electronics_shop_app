import React from 'react';
import { View, StyleSheet, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'gradient' | 'accent' | 'admin';
  elevation?: 'none' | 'small' | 'medium' | 'large';
}

export const Card: React.FC<CardProps> = ({
  children,
  onPress,
  style,
  variant = 'default',
  elevation = 'small',
}) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const getShadowStyle = () => {
    if (elevation === 'none') return {};
    if (elevation === 'medium') return SHADOWS.medium;
    if (elevation === 'large') return SHADOWS.dark;
    return SHADOWS.light;
  };

  const getContainerStyle = (): ViewStyle => {
    return {
      borderRadius: 16,
      borderWidth: isDarkMode ? 1 : 0,
      borderColor: isDarkMode ? theme.border : 'transparent',
      backgroundColor: variant === 'default' ? theme.card : 'transparent',
      overflow: 'hidden',
    };
  };

  const getGradientColors = () => {
    if (variant === 'gradient') return isDarkMode ? GRADIENTS.darkCard : GRADIENTS.lightCard;
    if (variant === 'accent') return GRADIENTS.primary;
    if (variant === 'admin') return GRADIENTS.admin;
    return null;
  };

  const content = getGradientColors() ? (
    <LinearGradient
      colors={getGradientColors()!}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.gradientContent, style]}
    >
      {children}
    </LinearGradient>
  ) : (
    <View style={[styles.innerContent, style]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        style={[getContainerStyle(), getShadowStyle()]}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[getContainerStyle(), getShadowStyle()]}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  gradientContent: {
    padding: 16,
  },
  innerContent: {
    padding: 16,
  },
});

export default Card;
