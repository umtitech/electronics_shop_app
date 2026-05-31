import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  BuyerTabParamList,
  BuyerHomeStackParamList,
  BuyerSearchStackParamList,
  BuyerCartStackParamList,
  BuyerProfileStackParamList,
} from './types';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Icon, IconName } from '../components/Icon';

// Screens imports
import HomeScreen from '../screens/buyer/HomeScreen';
import ProductListScreen from '../screens/buyer/ProductListScreen';
import ProductDetailScreen from '../screens/buyer/ProductDetailScreen';
import CartScreen from '../screens/buyer/CartScreen';
import WishlistScreen from '../screens/buyer/WishlistScreen';
import CheckoutScreen from '../screens/buyer/CheckoutScreen';
import OrderHistoryScreen from '../screens/buyer/OrderHistoryScreen';
import ChatSupportScreen from '../screens/buyer/ChatSupportScreen';
import ProfileScreen from '../screens/buyer/ProfileScreen';

const Tab = createBottomTabNavigator<BuyerTabParamList>();
const HomeStack = createNativeStackNavigator<BuyerHomeStackParamList>();
const SearchStack = createNativeStackNavigator<BuyerSearchStackParamList>();
const CartStack = createNativeStackNavigator<BuyerCartStackParamList>();
const ProfileStack = createNativeStackNavigator<BuyerProfileStackParamList>();

// --- Nested Stack Navigators ---

const HomeNavigator = () => (
  <HomeStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <HomeStack.Screen name="Home" component={HomeScreen} />
    <HomeStack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <HomeStack.Screen name="ProductList" component={ProductListScreen} />
    <HomeStack.Screen name="ChatSupport" component={ChatSupportScreen} />
  </HomeStack.Navigator>
);

const SearchNavigator = () => (
  <SearchStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <SearchStack.Screen name="ProductList" component={ProductListScreen} />
    <SearchStack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </SearchStack.Navigator>
);

const CartNavigator = () => (
  <CartStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <CartStack.Screen name="Cart" component={CartScreen} />
    <CartStack.Screen name="Checkout" component={CheckoutScreen} />
    <CartStack.Screen name="OrderDetails" component={OrderHistoryScreen} />
  </CartStack.Navigator>
);

const ProfileNavigator = () => (
  <ProfileStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <ProfileStack.Screen name="Profile" component={ProfileScreen} />
    <ProfileStack.Screen name="MyOrders" component={OrderHistoryScreen} />
    <ProfileStack.Screen name="ChatSupport" component={ChatSupportScreen} />
  </ProfileStack.Navigator>
);

// --- Main Bottom Tab Navigator ---

export const BuyerTabNavigator: React.FC = () => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const cartItemsCount = useCartStore((state) => state.getTotals().itemCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName: IconName = 'home';
          if (route.name === 'HomeTab') iconName = 'home';
          else if (route.name === 'SearchTab') iconName = 'search';
          else if (route.name === 'CartTab') iconName = 'shopping-cart';
          else if (route.name === 'WishlistTab') iconName = 'heart';
          else if (route.name === 'ProfileTab') iconName = 'user';

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchNavigator}
        options={{ tabBarLabel: 'Search' }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartNavigator}
        options={{
          tabBarLabel: 'Cart',
          tabBarBadge: cartItemsCount > 0 ? cartItemsCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.notification,
            color: '#FFFFFF',
            fontSize: 10,
            lineHeight: 14,
          },
        }}
      />
      <Tab.Screen
        name="WishlistTab"
        component={WishlistScreen}
        options={{ tabBarLabel: 'Wishlist' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileNavigator}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default BuyerTabNavigator;
//
