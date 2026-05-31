import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  fullScreen = false,
}) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  return (
    <View
      style={[
        styles.container,
        fullScreen ? styles.fullScreen : styles.embedded,
        { backgroundColor: theme.background },
      ]}
    >
      <ActivityIndicator size="large" color={theme.primary} />
      {message && (
        <Text style={[styles.text, { color: theme.textSecondary }]}>
          {message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  fullScreen: {
    flex: 1,
    ...StyleSheet.absoluteFill,
    zIndex: 999,
  },
  embedded: {
    flex: 1,
  },
  text: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default LoadingSpinner;
