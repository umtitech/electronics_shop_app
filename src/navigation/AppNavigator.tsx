import React, { useEffect, useRef, useState } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';

// Navigators / Screens
import SplashScreen from '../screens/shared/SplashScreen';
import AuthNavigator from './AuthNavigator';
import BuyerTabNavigator from './BuyerTabNavigator';
import AdminDrawerNavigator from './AdminDrawerNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const [navReady, setNavReady] = useState(false);

  useEffect(() => {
    if (!navReady || !navigationRef.current) return;
    const currentRoute = navigationRef.current.getCurrentRoute()?.name;
    if (currentRoute === 'Splash') return;

    if (!isAuthenticated) {
      navigationRef.current.reset({ index: 0, routes: [{ name: 'Auth' }] });
      return;
    }

    navigationRef.current.reset({
      index: 0,
      routes: [{ name: user?.role === 'admin' ? 'AdminApp' : 'BuyerApp' }],
    });
  }, [isAuthenticated, user?.role, navReady]);

  const handleNavigationReady = () => setNavReady(true);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={handleNavigationReady}
      theme={{
        dark: isDarkMode,
        colors: {
          primary: theme.primary,
          background: theme.background,
          card: theme.card,
          text: theme.text,
          border: theme.border,
          notification: theme.notification,
        },
      }}
    >
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="BuyerApp" component={BuyerTabNavigator} />
        <Stack.Screen name="AdminApp" component={AdminDrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
