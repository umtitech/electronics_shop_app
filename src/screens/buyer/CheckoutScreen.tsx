import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { orderService } from '../../services/orderService';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BuyerCartStackParamList } from '../../navigation/types';

interface CheckoutScreenProps {
  navigation: NativeStackNavigationProp<BuyerCartStackParamList, 'Checkout'>;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);

  const { items, clearCart, getTotals } = useCartStore();
  const totals = getTotals();

  // Address Form State
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [zipCode, setZipCode] = useState(user?.address?.zipCode || '');
  const [country, setCountry] = useState(user?.address?.country || '');
  const [paymentMethod, setPaymentMethod] = useState<'Credit Card' | 'Cash on Delivery'>('Credit Card');
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!street.trim()) newErrors.street = 'Street address is required';
    if (!city.trim()) newErrors.city = 'City is required';
    if (!zipCode.trim()) newErrors.zipCode = 'Zip code is required';
    if (!country.trim()) newErrors.country = 'Country is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setLoading(true);

    const orderData = {
      userId: user?.id || 'guest',
      userName: user?.name || 'Guest Customer',
      items: items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        brand: item.product.brand,
        price: item.product.discountPrice || item.product.price,
        quantity: item.quantity,
        image: item.product.images[0]
      })),
      totalAmount: totals.total,
      shippingAddress: { street, city, zipCode, country },
      paymentMethod
    };

    try {
      const response = await orderService.createOrder(orderData);
      setLoading(false);
      clearCart();
      Alert.alert(
        'Order Placed!',
        `Your order has been placed successfully. Order ID: ${response.id}`,
        [
          {
            text: 'Track Order',
            onPress: () => {
              // Route to profile screen stack or go back
              navigation.replace('OrderDetails', { orderId: response.id });
            }
          }
        ]
      );
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Error', err.message || 'Failed to place order.');
    }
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
        <Text style={[styles.headerTitle, { color: theme.text }]}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Progress Tracker */}
        <View style={styles.trackerContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Shipping Address</Text>
        </View>

        {/* Form Inputs */}
        <Card style={styles.formCard}>
          <Input
            label="Street Address"
            placeholder="123 Tech Lane, Apt 4B"
            value={street}
            onChangeText={setStreet}
            iconName="map-pin"
            error={errors.street}
          />
          <View style={styles.formRow}>
            <Input
              label="City"
              placeholder="New York"
              value={city}
              onChangeText={setCity}
              error={errors.city}
              containerStyle={{ flex: 1, marginRight: 10 }}
            />
            <Input
              label="Zip Code"
              placeholder="10001"
              value={zipCode}
              onChangeText={setZipCode}
              error={errors.zipCode}
              keyboardType="number-pad"
              containerStyle={{ flex: 0.8 }}
            />
          </View>
          <Input
            label="Country"
            placeholder="United States"
            value={country}
            onChangeText={setCountry}
            iconName="globe"
            error={errors.country}
          />
        </Card>

        {/* Payment Methods */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Payment Method</Text>
        <View style={[styles.paymentContainer, { backgroundColor: isDarkMode ? '#151C2C' : '#F1F5F9' }]}>
          <TouchableOpacity
            style={[
              styles.paymentTab,
              paymentMethod === 'Credit Card' && { backgroundColor: theme.primary },
            ]}
            onPress={() => setPaymentMethod('Credit Card')}
          >
            <Icon name="credit-card" size={16} color={paymentMethod === 'Credit Card' ? '#FFFFFF' : theme.textSecondary} />
            <Text style={[styles.paymentText, { color: paymentMethod === 'Credit Card' ? '#FFFFFF' : theme.textSecondary }]}>
              Credit Card
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.paymentTab,
              paymentMethod === 'Cash on Delivery' && { backgroundColor: theme.primary },
            ]}
            onPress={() => setPaymentMethod('Cash on Delivery')}
          >
            <Icon name="dollar-sign" size={16} color={paymentMethod === 'Cash on Delivery' ? '#FFFFFF' : theme.textSecondary} />
            <Text style={[styles.paymentText, { color: paymentMethod === 'Cash on Delivery' ? '#FFFFFF' : theme.textSecondary }]}>
              COD Cash
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary List */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Order Items Summary</Text>
        <Card style={styles.summaryCard}>
          {items.map((item) => (
            <View key={item.product.id} style={styles.summaryItem}>
              <Text numberOfLines={1} style={[styles.itemName, { color: theme.text }]}>
                {item.product.name}
              </Text>
              <Text style={[styles.itemQty, { color: theme.textSecondary }]}>
                x{item.quantity}
              </Text>
              <Text style={[styles.itemPrice, { color: theme.text }]}>
                ${(item.product.discountPrice || item.product.price) * item.quantity}
              </Text>
            </View>
          ))}
          <View style={[styles.summaryTotal, { borderTopColor: theme.border }]}>
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Final Amount Due</Text>
            <Text style={[styles.grandTotal, { color: theme.primary }]}>${totals.total}</Text>
          </View>
        </Card>
      </ScrollView>

      {/* Place Order CTA Button */}
      <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.card }]}>
        <Button
          title={`Place Order - $${totals.total}`}
          onPress={handlePlaceOrder}
          variant="gradient"
          loading={loading}
          style={styles.placeOrderBtn}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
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
    paddingHorizontal: 24,
    paddingBottom: 110,
  },
  trackerContainer: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 12,
  },
  formCard: {
    padding: 16,
  },
  formRow: {
    flexDirection: 'row',
  },
  paymentContainer: {
    flexDirection: 'row',
    height: 44,
    borderRadius: 22,
    padding: 3,
  },
  paymentTab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 19,
  },
  paymentText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  summaryCard: {
    padding: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemName: {
    flex: 1.5,
    fontSize: 13,
    fontWeight: '600',
  },
  itemQty: {
    flex: 0.5,
    fontSize: 13,
    textAlign: 'center',
  },
  itemPrice: {
    flex: 0.7,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  summaryTotal: {
    borderTopWidth: 1.2,
    paddingTop: 10,
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grandTotal: {
    fontSize: 16,
    fontWeight: '900',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 84,
    borderTopWidth: 1.5,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 10,
  },
  placeOrderBtn: {
    width: '100%',
  },
});

export default CheckoutScreen;
