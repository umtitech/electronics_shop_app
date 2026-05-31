import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text' | 'gradient' | 'danger';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const getButtonStyles = () => {
    const base: ViewStyle[] = [styles.button];

    // Size styles
    if (size === 'small') base.push(styles.btnSmall);
    else if (size === 'large') base.push(styles.btnLarge);
    else base.push(styles.btnMedium);

    // Variant styles
    if (variant === 'primary') {
      base.push({ backgroundColor: theme.primary });
    } else if (variant === 'secondary') {
      base.push({ backgroundColor: theme.secondary });
    } else if (variant === 'outline') {
      base.push({
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: theme.primary,
      });
    } else if (variant === 'danger') {
      base.push({ backgroundColor: theme.danger });
    } else if (variant === 'text') {
      base.push({ backgroundColor: 'transparent', paddingHorizontal: 4 });
    }

    if (disabled) {
      base.push({ backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0', opacity: 0.6 });
    }

    return base;
  };

  const getTextColor = () => {
    if (disabled) return isDarkMode ? '#64748B' : '#94A3B8';
    if (variant === 'outline' || variant === 'text') return theme.primary;
    return '#FFFFFF';
  };

  const renderContent = () => (
    <>
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.text,
              {
                color: getTextColor(),
                fontSize: size === 'small' ? 13 : size === 'large' ? 16 : 14,
                fontWeight: size === 'large' ? '700' : '600',
                marginLeft: icon ? 8 : 0,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </>
  );

  if (variant === 'gradient' && !disabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        disabled={disabled || loading}
        style={[styles.container, style]}
      >
        <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[...getButtonStyles(), { backgroundColor: 'transparent', width: '100%' }]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled || loading}
      style={[getButtonStyles(), style]}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  button: {
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnSmall: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  btnMedium: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  btnLarge: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  text: {
    textAlign: 'center',
  },
});

export default Button;
