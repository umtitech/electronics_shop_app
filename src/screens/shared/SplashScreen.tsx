import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { Icon } from '../../components/Icon';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Splash'>;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }) => {
  const { isAuthenticated, user, isDarkMode } = useAuthStore();
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated && user) {
        if (user.role === 'admin') {
          navigation.replace('AdminApp', { screen: 'Dashboard' });
        } else {
          navigation.replace('BuyerApp', { screen: 'HomeTab' });
        }
      } else {
        navigation.replace('Auth', { screen: 'Onboarding' });
      }
    }, 2000); // 2 seconds splash simulation

    return () => clearTimeout(timer);
  }, [isAuthenticated, user]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode ? ['#0B132B', '#090D16'] : ['#E2E8F0', '#F8FAFC']}
        style={styles.gradient}
      >
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoBadge}
          >
            <Icon name="cpu" size={48} color="#FFFFFF" />
          </LinearGradient>
          <Text style={[styles.title, { color: theme.text }]}>AYAN</Text>
          <Text style={[styles.subtitle, { color: COLORS.dark.primary }]}>ELECTRONICS</Text>
        </View>

        <View style={styles.footer}>
          <ActivityIndicator size="small" color={COLORS.dark.primary} style={styles.loader} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Starting Ayan Shop...
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 6,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 4,
    marginTop: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  loader: {
    marginBottom: 10,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 1,
  },
});

export default SplashScreen;
