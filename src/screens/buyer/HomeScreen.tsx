import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useProductStore } from '../../store/productStore';
import { useCartStore } from '../../store/cartStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { Icon } from '../../components/Icon';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { CATEGORIES, Product } from '../../constants/mockData';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BuyerHomeStackParamList } from '../../navigation/types';

const { width } = Dimensions.get('window');

interface HomeScreenProps {
  navigation: NativeStackNavigationProp<BuyerHomeStackParamList, 'Home'>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);

  const { products, fetchProducts, isLoading } = useProductStore();
  const cartItemsCount = useCartStore((state) => state.getTotals().itemCount);
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const handleSearch = () => {
    if (search.trim()) {
      navigation.navigate('ProductList', { searchQuery: search });
    }
  };

  const handleCategoryPress = (catId: string) => {
    setSelectedCat(catId);
    navigation.navigate('ProductList', { categoryId: catId === 'all' ? undefined : catId });
  };

  const renderProductItem = ({ item }: { item: Product }) => {
    const discounted = !!item.discountPrice;
    const wishlisted = isInWishlist(item.id);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        style={styles.productCardContainer}
      >
        <Card style={styles.productCard}>
          {/* Wishlist Button */}
          <TouchableOpacity
            style={[styles.wishlistIcon, { backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.8)' }]}
            onPress={() => toggleWishlist(item)}
          >
            <Icon
              name="heart"
              size={16}
              color={wishlisted ? theme.danger : theme.textSecondary}
              style={wishlisted && { fill: theme.danger }}
            />
          </TouchableOpacity>

          {/* Product Image */}
          <Image source={{ uri: item.images[0] }} style={styles.productImage} resizeMode="cover" />

          {/* Brand */}
          <Text style={[styles.productBrand, { color: theme.textSecondary }]}>{item.brand}</Text>

          {/* Name */}
          <Text numberOfLines={1} style={[styles.productName, { color: theme.text }]}>
            {item.name}
          </Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Icon name="star" size={14} color={theme.star} style={{ fill: theme.star }} />
            <Text style={[styles.ratingText, { color: theme.text }]}>{item.rating}</Text>
            <Text style={[styles.reviewsCount, { color: theme.textSecondary }]}>
              ({item.reviewsCount})
            </Text>
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            {discounted ? (
              <>
                <Text style={[styles.discountPrice, { color: theme.primary }]}>
                  ${item.discountPrice}
                </Text>
                <Text style={styles.originalPrice}>${item.price}</Text>
              </>
            ) : (
              <Text style={[styles.price, { color: theme.text }]}>${item.price}</Text>
            )}
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const featuredProducts = products.filter((p) => p.featured);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={{ uri: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' }} style={styles.avatar} />
          <View style={styles.greetingContainer}>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>Hello,</Text>
            <Text style={[styles.username, { color: theme.text }]}>{user?.name || 'Customer'}</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.headerIconBtn, { borderColor: theme.border }]}
            onPress={() => navigation.navigate('ChatSupport')}
          >
            <Icon name="message-square" size={20} color={theme.text} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerIconBtn, { borderColor: theme.border }]}
            onPress={() => navigation.getParent()?.navigate('CartTab', { screen: 'Cart' })}
          >
            <Icon name="shopping-cart" size={20} color={theme.text} />
            {cartItemsCount > 0 && (
              <View style={[styles.cartBadge, { backgroundColor: theme.notification }]}>
                <Text style={styles.cartBadgeText}>{cartItemsCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
      >
        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={[styles.searchBar, { backgroundColor: isDarkMode ? '#151C2C' : '#FFFFFF', borderColor: theme.border }]}>
            <Icon name="search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
            <TextInput
              placeholder="Search mobiles, laptops, smart watches..."
              placeholderTextColor={theme.textSecondary}
              style={[styles.searchInput, { color: theme.text }]}
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={handleSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Icon name="x" size={18} color={theme.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Featured Card Banner (Slider) */}
        {featuredProducts.length > 0 && (
          <View style={styles.carouselContainer}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Special Offers</Text>
            <FlatList
              data={featuredProducts}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.95}
                  onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                  style={styles.bannerContainer}
                >
                  <LinearGradient
                    colors={GRADIENTS.primary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.bannerGradient}
                  >
                    <View style={styles.bannerInfo}>
                      <Badge label="Featured" variant="warning" style={styles.bannerBadge} />
                      <Text numberOfLines={2} style={styles.bannerTitle}>
                        {item.name}
                      </Text>
                      <Text style={styles.bannerPrice}>
                        Starting at <Text style={styles.bannerBoldPrice}>${item.discountPrice || item.price}</Text>
                      </Text>
                      <View style={styles.bannerShopNow}>
                        <Text style={styles.bannerShopText}>Shop Now</Text>
                        <Icon name="arrow-right" size={14} color="#FFFFFF" />
                      </View>
                    </View>
                    <Image source={{ uri: item.images[0] }} style={styles.bannerImage} resizeMode="contain" />
                  </LinearGradient>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Category Selector */}
        <View style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => handleCategoryPress(cat.id)}
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: active ? theme.primary : isDarkMode ? '#151C2C' : '#FFFFFF',
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.categoryText, { color: active ? '#FFFFFF' : theme.text, fontWeight: active ? '700' : '500' }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Popular Grid */}
        <View style={styles.popularSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Popular Products</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ProductList', {})}>
              <Text style={[styles.viewAllText, { color: theme.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={products}
            renderItem={renderProductItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.gridRow}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  greetingContainer: {
    marginLeft: 12,
  },
  greeting: {
    fontSize: 12,
    fontWeight: '500',
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  searchSection: {
    paddingHorizontal: 24,
    marginVertical: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  carouselContainer: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  bannerContainer: {
    width: width - 48,
    marginHorizontal: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  bannerGradient: {
    flexDirection: 'row',
    padding: 20,
    height: 160,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerInfo: {
    flex: 1.2,
    justifyContent: 'center',
  },
  bannerBadge: {
    marginBottom: 8,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
    lineHeight: 24,
  },
  bannerPrice: {
    color: '#E2E8F0',
    fontSize: 13,
  },
  bannerBoldPrice: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  bannerShopNow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 4,
  },
  bannerShopText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  bannerImage: {
    flex: 0.8,
    height: '100%',
    width: '100%',
  },
  categoriesSection: {
    marginBottom: 16,
  },
  categoriesScroll: {
    paddingHorizontal: 24,
    gap: 10,
  },
  categoryPill: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  categoryText: {
    fontSize: 13,
  },
  popularSection: {
    paddingHorizontal: 12,
    marginBottom: 40,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 12,
    marginBottom: 10,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '700',
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  productCardContainer: {
    width: '50%',
    padding: 8,
  },
  productCard: {
    padding: 10,
    position: 'relative',
  },
  wishlistIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  productImage: {
    width: '100%',
    height: 110,
    borderRadius: 10,
    marginBottom: 10,
  },
  productBrand: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
  },
  reviewsCount: {
    fontSize: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
  },
  discountPrice: {
    fontSize: 15,
    fontWeight: '800',
  },
  originalPrice: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
});

export default HomeScreen;
