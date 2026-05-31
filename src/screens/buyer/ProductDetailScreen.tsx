import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  Modal,
  Dimensions,
  SafeAreaView,
  Alert,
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
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { BuyerHomeStackParamList } from '../../navigation/types';

const { width } = Dimensions.get('window');

interface ProductDetailScreenProps {
  navigation: NativeStackNavigationProp<BuyerHomeStackParamList, 'ProductDetail'>;
  route: RouteProp<BuyerHomeStackParamList, 'ProductDetail'>;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({ navigation, route }) => {
  const { productId } = route.params;
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);

  const { selectedProduct, selectProduct, addReview } = useProductStore();
  const addItemToCart = useCartStore((state) => state.addItem);
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    selectProduct(productId);
  }, [productId]);

  if (!selectedProduct) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Product details loading...</Text>
      </SafeAreaView>
    );
  }

  const p = selectedProduct;
  const isWishlisted = isInWishlist(p.id);
  const discounted = !!p.discountPrice;
  const currentPrice = p.discountPrice || p.price;

  const handleAddToCart = () => {
    addItemToCart(p, quantity);
    Alert.alert('Added to Cart', `${quantity}x ${p.name} added to your shopping cart.`, [
      { text: 'Continue Shopping' },
      { text: 'Go to Cart', onPress: () => navigation.getParent()?.navigate('CartTab') },
    ]);
  };

  const handleAddReview = () => {
    if (!reviewComment.trim()) {
      Alert.alert('Error', 'Please enter a review message.');
      return;
    }
    addReview(p.id, user?.name || 'Anonymous', reviewRating, reviewComment);
    setReviewComment('');
    setReviewRating(5);
    setReviewModalVisible(false);
    Alert.alert('Review Added', 'Thank you for your rating!');
  };

  const incrementQty = () => {
    if (quantity < p.stock) setQuantity(quantity + 1);
  };

  const decrementQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.circleBtn, { borderColor: theme.border }]}
        >
          <Icon name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text numberOfLines={1} style={[styles.headerTitle, { color: theme.text }]}>
          Details
        </Text>
        <TouchableOpacity
          onPress={() => toggleWishlist(p)}
          style={[styles.circleBtn, { borderColor: theme.border }]}
        >
          <Icon
            name="heart"
            size={20}
            color={isWishlisted ? theme.danger : theme.text}
            style={isWishlisted && { fill: theme.danger }}
          />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Images Carousel */}
        <View style={styles.carouselContainer}>
          <FlatList
            data={p.images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setActiveImageIndex(index);
            }}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.carouselImage} resizeMode="contain" />
            )}
          />
          {/* Carousel dots */}
          <View style={styles.dotsContainer}>
            {p.images.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      i === activeImageIndex ? theme.primary : theme.border,
                    width: i === activeImageIndex ? 16 : 6,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        {/* Product Details Card */}
        <View style={styles.detailsContainer}>
          <Text style={[styles.brand, { color: theme.primary }]}>{p.brand}</Text>
          <Text style={[styles.name, { color: theme.text }]}>{p.name}</Text>

          <View style={styles.ratingRow}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Icon
                  key={s}
                  name="star"
                  size={16}
                  color={s <= Math.round(p.rating) ? theme.star : theme.border}
                  style={s <= Math.round(p.rating) && { fill: theme.star }}
                />
              ))}
            </View>
            <Text style={[styles.ratingText, { color: theme.text }]}>{p.rating}</Text>
            <Text style={[styles.reviewsCount, { color: theme.textSecondary }]}>
              ({p.reviewsCount} verified reviews)
            </Text>
          </View>

          {/* Pricing Box */}
          <View style={styles.priceRow}>
            <View>
              {discounted ? (
                <View style={styles.priceContainer}>
                  <Text style={[styles.discountPrice, { color: theme.primary }]}>
                    ${p.discountPrice}
                  </Text>
                  <Text style={styles.originalPrice}>${p.price}</Text>
                  <Badge label="SAVE DISCOUNT" variant="success" />
                </View>
              ) : (
                <Text style={[styles.price, { color: theme.text }]}>${p.price}</Text>
              )}
            </View>
            <View style={[styles.stockBadge, { backgroundColor: p.stock > 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' }]}>
              <Text style={{ color: p.stock > 0 ? theme.success : theme.danger, fontWeight: '700', fontSize: 12 }}>
                {p.stock > 0 ? `${p.stock} In Stock` : 'Out of Stock'}
              </Text>
            </View>
          </View>

          {/* Description */}
          <Text style={[styles.sectionHeading, { color: theme.text }]}>Description</Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>{p.description}</Text>

          {/* Specs Sheet */}
          <Text style={[styles.sectionHeading, { color: theme.text }]}>Technical Specifications</Text>
          <View style={[styles.specsBox, { borderColor: theme.border }]}>
            {Object.entries(p.specs).map(([key, val], idx) => (
              <View
                key={key}
                style={[
                  styles.specRow,
                  {
                    borderBottomWidth: idx < Object.keys(p.specs).length - 1 ? 1 : 0,
                    borderBottomColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.specKey, { color: theme.textSecondary }]}>{key}</Text>
                <Text style={[styles.specValue, { color: theme.text }]}>{val}</Text>
              </View>
            ))}
          </View>

          {/* Reviews List */}
          <View style={styles.reviewsHeaderRow}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>Customer Reviews</Text>
            <TouchableOpacity onPress={() => setReviewModalVisible(true)}>
              <Text style={[styles.addReviewLink, { color: theme.primary }]}>Write Review</Text>
            </TouchableOpacity>
          </View>

          {p.reviews.length === 0 ? (
            <Text style={[styles.noReviewsText, { color: theme.textSecondary }]}>
              No reviews for this product yet. Be the first to share your thoughts!
            </Text>
          ) : (
            p.reviews.map((rev) => (
              <Card key={rev.id} style={styles.reviewCard}>
                <View style={styles.reviewUserRow}>
                  <Text style={[styles.reviewUserName, { color: theme.text }]}>{rev.userName}</Text>
                  <Text style={[styles.reviewDate, { color: theme.textSecondary }]}>{rev.date}</Text>
                </View>
                <View style={styles.reviewStars}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Icon
                      key={s}
                      name="star"
                      size={12}
                      color={s <= rev.rating ? theme.star : theme.border}
                      style={s <= rev.rating && { fill: theme.star }}
                    />
                  ))}
                </View>
                <Text style={[styles.reviewComment, { color: theme.textSecondary }]}>
                  {rev.comment}
                </Text>
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Buy/Cart Bar */}
      <View style={[styles.bottomBar, { borderTopColor: theme.border, backgroundColor: theme.card }]}>
        <View style={[styles.qtySelector, { borderColor: theme.border }]}>
          <TouchableOpacity onPress={decrementQty} style={styles.qtyBtn}>
            <Icon name="minus" size={16} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.qtyText, { color: theme.text }]}>{quantity}</Text>
          <TouchableOpacity onPress={incrementQty} style={styles.qtyBtn}>
            <Icon name="plus" size={16} color={theme.text} />
          </TouchableOpacity>
        </View>

        <Button
          title="Add To Cart"
          onPress={handleAddToCart}
          variant="gradient"
          disabled={p.stock === 0}
          icon={<Icon name="shopping-cart" size={18} color="#FFFFFF" />}
          style={styles.addToCartBtn}
        />
      </View>

      {/* Add Review Modal */}
      <Modal visible={reviewModalVisible} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Write a Review</Text>
              <TouchableOpacity onPress={() => setReviewModalVisible(false)}>
                <Icon name="x" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalLabel, { color: theme.textSecondary }]}>Your Rating</Text>
              <View style={styles.ratingSelector}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setReviewRating(star)}>
                    <Icon
                      name="star"
                      size={32}
                      color={star <= reviewRating ? theme.star : theme.border}
                      style={star <= reviewRating && { fill: theme.star }}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <Input
                label="Your Review"
                placeholder="Share your experience with this device..."
                value={reviewComment}
                onChangeText={setReviewComment}
                multiline
                numberOfLines={4}
                inputStyle={{ height: 100, textAlignVertical: 'top' }}
              />

              <Button title="Submit Review" onPress={handleAddReview} variant="gradient" style={styles.submitReviewBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  carouselContainer: {
    width: width,
    height: 250,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselImage: {
    width: width,
    height: 230,
  },
  dotsContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
  },
  dot: {
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
  detailsContainer: {
    paddingHorizontal: 24,
    marginTop: 20,
  },
  brand: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stars: {
    flexDirection: 'row',
    marginRight: 6,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    marginRight: 6,
  },
  reviewsCount: {
    fontSize: 13,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontSize: 22,
    fontWeight: '900',
  },
  discountPrice: {
    fontSize: 22,
    fontWeight: '900',
  },
  originalPrice: {
    fontSize: 16,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  stockBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
    marginTop: 10,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 24,
  },
  specsBox: {
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 24,
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  specKey: {
    flex: 1.2,
    fontSize: 13,
    fontWeight: '600',
  },
  specValue: {
    flex: 1.8,
    fontSize: 13,
    fontWeight: '500',
  },
  reviewsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addReviewLink: {
    fontSize: 14,
    fontWeight: '700',
  },
  noReviewsText: {
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
    marginVertical: 16,
  },
  reviewCard: {
    padding: 14,
    marginBottom: 10,
  },
  reviewUserRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  reviewUserName: {
    fontSize: 13,
    fontWeight: '700',
  },
  reviewDate: {
    fontSize: 11,
  },
  reviewStars: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  reviewComment: {
    fontSize: 13,
    lineHeight: 18,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    borderTopWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 15,
  },
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    height: 48,
    flex: 0.9,
    justifyContent: 'space-between',
  },
  qtyBtn: {
    width: 38,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
  },
  addToCartBtn: {
    flex: 1.1,
    height: 48,
    marginLeft: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    height: '55%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  modalBody: {
    flex: 1,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  ratingSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  submitReviewBtn: {
    marginTop: 10,
  },
});

export default ProductDetailScreen;
