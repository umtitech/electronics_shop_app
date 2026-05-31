import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../../store/authStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { useCartStore } from '../../store/cartStore';
import { Icon } from '../../components/Icon';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Product } from '../../constants/mockData';
import { BuyerTabParamList } from '../../navigation/types';

type WishlistNavigationProp = BottomTabNavigationProp<BuyerTabParamList, 'WishlistTab'>;

export const WishlistScreen: React.FC = () => {
  const navigation = useNavigation<WishlistNavigationProp>();
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const { wishlist, toggleWishlist } = useWishlistStore();
  const addItemToCart = useCartStore((state) => state.addItem);

  const handleAddToCart = (product: Product) => {
    addItemToCart(product, 1);
    Alert.alert('Added to Cart', `${product.name} added to your shopping cart.`);
  };

  const renderWishlistItem = ({ item }: { item: Product }) => {
    const discounted = !!item.discountPrice;
    const actualPrice = item.discountPrice || item.price;

    return (
      <View style={styles.cardContainer}>
        <Card style={styles.wishCard}>
          <TouchableOpacity
            style={[styles.removeIcon, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}
            onPress={() => toggleWishlist(item)}
          >
            <Icon name="x" size={14} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate('HomeTab', { screen: 'ProductDetail', params: { productId: item.id } })}
          >
            <Image source={{ uri: item.images[0] }} style={styles.image} resizeMode="contain" />
          </TouchableOpacity>

          <Text numberOfLines={1} style={[styles.brand, { color: theme.textSecondary }]}>
            {item.brand}
          </Text>
          <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>
            {item.name}
          </Text>
          
          <Text style={[styles.price, { color: theme.primary }]}>${actualPrice}</Text>

          <Button
            title="Add To Cart"
            onPress={() => handleAddToCart(item)}
            variant="outline"
            size="small"
            style={styles.cartBtn}
            icon={<Icon name="shopping-cart" size={14} color={theme.primary} />}
          />
        </Card>
      </View>
    );
  };

  if (wishlist.length === 0) {
    return (
      <SafeAreaView style={[styles.emptyContainer, { backgroundColor: theme.background }]}>
        <View style={styles.emptyContent}>
          <Icon name="heart" size={72} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Your Wishlist is Empty</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Save electronics you want to watch or buy later by tapping the heart icon on cards.
          </Text>
          <Button
            title="Discover Products"
            onPress={() => navigation.navigate('HomeTab')}
            variant="gradient"
            style={styles.exploreBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Wishlist ({wishlist.length})</Text>
      </View>

      <FlatList
        data={wishlist}
        renderItem={renderWishlistItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  cardContainer: {
    width: '50%',
    padding: 8,
  },
  wishCard: {
    padding: 10,
    alignItems: 'center',
    position: 'relative',
  },
  removeIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  image: {
    width: '100%',
    height: 95,
    borderRadius: 8,
    marginVertical: 10,
  },
  brand: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  cartBtn: {
    width: '100%',
    height: 36,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  exploreBtn: {
    width: 180,
  },
});

export default WishlistScreen;
