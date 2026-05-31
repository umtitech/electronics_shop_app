import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerContentComponentProps } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminDrawerParamList, AdminProductsStackParamList, AdminChatStackParamList } from './types';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/authStore';
import { Icon, IconName } from '../components/Icon';

// Admin Screens
import DashboardScreen from '../screens/admin/DashboardScreen';
import ManageProductsScreen from '../screens/admin/ManageProductsScreen';
import EditProductScreen from '../screens/admin/EditProductScreen';
import OrdersManagementScreen from '../screens/admin/OrdersManagementScreen';
import UserManagementScreen from '../screens/admin/UserManagementScreen';
import ChatInboxScreen from '../screens/admin/ChatInboxScreen';
import ChatRoomScreen from '../screens/admin/ChatRoomScreen';

const Drawer = createDrawerNavigator<AdminDrawerParamList>();
const ProductsStack = createNativeStackNavigator<AdminProductsStackParamList>();
const ChatStack = createNativeStackNavigator<AdminChatStackParamList>();

// --- Nested Stack Navigators ---

const ProductsNavigator = () => (
  <ProductsStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <ProductsStack.Screen name="ManageProducts" component={ManageProductsScreen} />
    <ProductsStack.Screen name="AddProduct" component={EditProductScreen} />
    <ProductsStack.Screen name="EditProduct" component={EditProductScreen} />
  </ProductsStack.Navigator>
);

const ChatInboxNavigator = () => (
  <ChatStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <ChatStack.Screen name="ChatInbox" component={ChatInboxScreen} />
    <ChatStack.Screen name="ChatRoom" component={ChatRoomScreen} />
  </ChatStack.Navigator>
);

// --- Custom Drawer Sidebar Content ---

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Do you want to log out from Admin Console?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => logout() }
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <DrawerContentScrollView {...props}>
        {/* Admin Details Banner */}
        <View style={[styles.adminBanner, { borderBottomColor: theme.border }]}>
          <View style={[styles.avatarBadge, { backgroundColor: theme.primary }]}>
            <Icon name="shield" size={24} color="#FFFFFF" />
          </View>
          <Text style={[styles.adminName, { color: theme.text }]}>{user?.name || 'Administrator'}</Text>
          <Text style={[styles.adminEmail, { color: theme.textSecondary }]}>{user?.email}</Text>
        </View>

        {/* Navigation list */}
        <View style={styles.drawerItems}>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      {/* Footer Log Out */}
      <TouchableOpacity
        onPress={handleSignOut}
        style={[styles.logoutRow, { borderTopColor: theme.border }]}
      >
        <Icon name="log-out" size={20} color={theme.danger} />
        <Text style={[styles.logoutText, { color: theme.danger }]}>Exit Console</Text>
      </TouchableOpacity>
    </View>
  );
};

// --- Main Drawer Navigator ---

export const AdminDrawerNavigator: React.FC = () => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const getIcon = (routeName: string, color: string, size: number) => {
    let iconName: IconName = 'grid';
    if (routeName === 'Dashboard') iconName = 'trending-up';
    else if (routeName === 'ManageProductsStack') iconName = 'package';
    else if (routeName === 'OrdersManagement') iconName = 'archive';
    else if (routeName === 'UserManagement') iconName = 'users';
    else if (routeName === 'ChatInboxStack') iconName = 'message-square';

    return <Icon name={iconName} size={size} color={color} />;
  };

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        drawerActiveTintColor: theme.primary,
        drawerInactiveTintColor: theme.textSecondary,
        drawerActiveBackgroundColor: theme.primaryLight,
        drawerStyle: {
          width: 280,
        },
        drawerLabelStyle: {
          fontSize: 13,
          fontWeight: '700',
          marginLeft: -10,
        },
        drawerIcon: ({ color, size }) => getIcon(route.name, color, size),
      })}
    >
      <Drawer.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ drawerLabel: 'Admin Dashboard' }}
      />
      <Drawer.Screen
        name="ManageProductsStack"
        component={ProductsNavigator}
        options={{ drawerLabel: 'Products Catalog' }}
      />
      <Drawer.Screen
        name="OrdersManagement"
        component={OrdersManagementScreen}
        options={{ drawerLabel: 'Orders Management' }}
      />
      <Drawer.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{ drawerLabel: 'Users Management' }}
      />
      <Drawer.Screen
        name="ChatInboxStack"
        component={ChatInboxNavigator}
        options={{ drawerLabel: 'Customer Messages' }}
      />
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  adminBanner: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1.5,
    marginBottom: 10,
  },
  avatarBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  adminName: {
    fontSize: 16,
    fontWeight: '800',
  },
  adminEmail: {
    fontSize: 12,
    marginTop: 4,
  },
  drawerItems: {
    flex: 1,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderTopWidth: 1.5,
    gap: 12,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default AdminDrawerNavigator;
