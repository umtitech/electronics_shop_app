import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type BuyerTabParamList = {
  HomeTab?: NavigatorScreenParams<BuyerHomeStackParamList>;
  SearchTab?: NavigatorScreenParams<BuyerSearchStackParamList>;
  CartTab?: NavigatorScreenParams<BuyerCartStackParamList>;
  WishlistTab?: undefined;
  ProfileTab?: NavigatorScreenParams<BuyerProfileStackParamList>;
};

export type BuyerHomeStackParamList = {
  Home: undefined;
  ProductDetail: { productId: string };
  ChatSupport: undefined;
  ProductList: { categoryId?: string; searchQuery?: string };
};

export type BuyerSearchStackParamList = {
  ProductList: { categoryId?: string; searchQuery?: string };
  ProductDetail: { productId: string };
};

export type BuyerCartStackParamList = {
  Cart: undefined;
  Checkout: undefined;
  OrderDetails: { orderId: string };
};

export type BuyerProfileStackParamList = {
  Profile: undefined;
  MyOrders: undefined;
  OrderDetails: { orderId: string };
  ChatSupport: undefined;
};

export type AdminDrawerParamList = {
  Dashboard: undefined;
  ManageProductsStack: NavigatorScreenParams<AdminProductsStackParamList>;
  OrdersManagement: undefined;
  UserManagement: undefined;
  ChatInboxStack: NavigatorScreenParams<AdminChatStackParamList>;
};

export type AdminProductsStackParamList = {
  ManageProducts: undefined;
  AddProduct: undefined;
  EditProduct: { productId: string };
};

export type AdminChatStackParamList = {
  ChatInbox: undefined;
  ChatRoom: { userId: string; userName: string };
};

export type RootStackParamList = {
  Splash: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  BuyerApp: NavigatorScreenParams<BuyerTabParamList>;
  AdminApp: NavigatorScreenParams<AdminDrawerParamList>;
};
