import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useCartStore, CartItem } from '../../store/cartStore';
import { Icon } from '../../components/Icon';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BuyerCartStackParamList } from '../../navigation/types';

interface CartScreenProps {
  navigation: NativeStackNavigationProp<BuyerCartStackParamList, 'Cart'>;
}

export const CartScreen: React.FC<CartScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const { items, removeItem, updateQuantity, getTotals } = useCartStore();
  const totals = getTotals();

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    const p = item.product;
    const discounted = !!p.discountPrice;
    const price = p.discountPrice || p.price;

    return (
      <Card style={styles.cartCard}>
        <View style={styles.cardRow}>
          <Image source={{ uri: p.images[0] }} style={styles.productImage} resizeMode="contain" />
          
          <View style={styles.infoContainer}>
            <View style={styles.nameRow}>
              <Text numberOfLines={1} style={[styles.productName, { color: theme.text }]}>
                {p.name}
              </Text>
              <TouchableOpacity onPress={() => removeItem(p.id)} style={styles.deleteBtn}>
                <Icon name="trash-2" size={16} color={theme.danger} />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.productBrand, { color: theme.textSecondary }]}>{p.brand}</Text>
            
            <View style={styles.priceRow}>
              {discounted ? (
                <View style={styles.priceContainer}>
                  <Text style={[styles.price, { color: theme.primary }]}>${p.discountPrice}</Text>
                  <Text style={styles.originalPrice}>${p.price}</Text>
                </View>
              ) : (
                <Text style={[styles.price, { color: theme.text }]}>${p.price}</Text>
              )}
            </View>

            <View style={styles.bottomControls}>
              <View style={[styles.qtyStepper, { borderColor: theme.border }]}>
                <TouchableOpacity
                  onPress={() => updateQuantity(p.id, item.quantity - 1)}
                  style={styles.stepperBtn}
                >
                  <Icon name="minus" size={14} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.qtyText, { color: theme.text }]}>{item.quantity}</Text>
                <TouchableOpacity
                  onPress={() => updateQuantity(p.id, item.quantity + 1)}
                  style={styles.stepperBtn}
                  disabled={item.quantity >= p.stock}
                >
                  <Icon name={item.quantity >= p.stock ? 'lock' : 'plus'} size={14} color={item.quantity >= p.stock ? theme.textSecondary : theme.text} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.itemSubtotal, { color: theme.text }]}>
                Subtotal: ${price * item.quantity}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    );
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={[styles.emptyContainer, { backgroundColor: theme.background }]}>
        <View style={styles.emptyContent}>
          <Icon name="shopping-bag" size={72} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Your Cart is Empty</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Looks like you haven't added any tech items to your cart yet. Explore premium gadgets on home.
          </Text>
          <Button
            title="Explore Products"
            onPress={() => navigation.getParent()?.navigate('HomeTab')}
            variant="gradient"
            style={styles.shopBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Shopping Cart</Text>
      </View>

      <FlatList
        data={items}
        renderItem={renderCartItem}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Pricing and Action Footer */}
      <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        <View style={styles.pricingSummary}>
          <View style={styles.summaryRow}>
            <Text style={{ color: theme.textSecondary }}>Subtotal</Text>
            <Text style={{ color: theme.text }}>${totals.subtotal}</Text>
          </View>
          {totals.discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={{ color: theme.success }}>Discounts</Text>
              <Text style={{ color: theme.success }}>-${totals.discount}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={{ color: theme.textSecondary }}>Shipping</Text>
            <Text style={{ color: theme.text }}>
              {totals.shipping === 0 ? 'FREE' : `$${totals.shipping}`}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={{ color: theme.textSecondary }}>Tax (8%)</Text>
            <Text style={{ color: theme.text }}>${totals.tax}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: theme.border }]}>
            <Text style={[styles.totalLabel, { color: theme.text }]}>Total Amount</Text>
            <Text style={[styles.totalVal, { color: theme.primary }]}>${totals.total}</Text>
          </View>
        </View>

        <Button
          title="Proceed to Checkout"
          onPress={handleCheckout}
          variant="gradient"
          style={styles.checkoutBtn}
          icon={<Icon name="credit-card" size={18} color="#FFFFFF" />}
        />
      </View>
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
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  cartCard: {
    marginBottom: 14,
    padding: 12,
  },
  cardRow: {
    flexDirection: 'row',
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    alignSelf: 'center',
  },
  infoContainer: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    flex: 0.9,
  },
  deleteBtn: {
    padding: 4,
  },
  productBrand: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  priceRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
  },
  originalPrice: {
    fontSize: 11,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyStepper: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 8,
    height: 32,
    alignItems: 'center',
    width: 90,
    justifyContent: 'space-between',
  },
  stepperBtn: {
    width: 28,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
  },
  itemSubtotal: {
    fontSize: 12,
    fontWeight: '600',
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
  shopBtn: {
    width: 180,
  },
  footer: {
    borderTopWidth: 1.5,
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  pricingSummary: {
    marginBottom: 16,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalRow: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
  },
  checkoutBtn: {
    width: '100%',
  },
});

export default CartScreen;
