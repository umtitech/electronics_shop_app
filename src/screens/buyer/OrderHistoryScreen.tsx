import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity, RefreshControl, Modal, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { orderService } from '../../services/orderService';
import { Order, OrderItem } from '../../constants/mockData';
import { Icon } from '../../components/Icon';
import { Card } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { RouteProp } from '@react-navigation/native';
import { BuyerCartStackParamList, BuyerProfileStackParamList } from '../../navigation/types';
import { formatters } from '../../utils/formatters';

type OrderHistoryRouteProp =
  | RouteProp<BuyerProfileStackParamList, 'OrderDetails'>
  | RouteProp<BuyerCartStackParamList, 'OrderDetails'>;

interface OrderHistoryScreenProps {
  route?: OrderHistoryRouteProp;
}

export const OrderHistoryScreen: React.FC<OrderHistoryScreenProps> = ({ route }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);
  const orderId = route?.params?.orderId;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchUserOrders = async () => {
    setLoading(true);
    try {
      const list = await orderService.getOrders(user?.id);
      // Sort orders by date descending
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(list);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, []);

  useEffect(() => {
    if (orderId && orders.length > 0) {
      const selected = orders.find((order) => order.id === orderId);
      if (selected) {
        setSelectedOrder(selected);
      }
    }
  }, [orderId, orders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUserOrders();
    setRefreshing(false);
  };

  const getStatusVariant = (status: Order['status']) => {
    switch (status) {
      case 'Confirmed': return 'info';
      case 'Shipped': return 'warning';
      case 'Delivered': return 'success';
      default: return 'primary';
    }
  };

  const renderStatusTimeline = (order: Order) => {
    const statuses: Order['status'][] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];
    const currentIndex = statuses.indexOf(order.status);

    return (
      <View style={styles.timelineContainer}>
        {statuses.map((step, index) => {
          const completed = index <= currentIndex;
          const lineCompleted = index < currentIndex;
          const active = index === currentIndex;

          return (
            <View key={step} style={styles.timelineStepContainer}>
              <View style={styles.stepIndicatorRow}>
                {/* Timeline Dot */}
                <View
                  style={[
                    styles.timelineDot,
                    {
                      backgroundColor: completed ? theme.primary : theme.border,
                      borderColor: active ? theme.text : 'transparent',
                      borderWidth: active ? 2 : 0,
                    },
                  ]}
                >
                  <Icon
                    name={completed ? 'check' : 'circle'}
                    size={10}
                    color={completed ? '#FFFFFF' : theme.textSecondary}
                  />
                </View>
                {/* Connector Line */}
                {index < statuses.length - 1 && (
                  <View
                    style={[
                      styles.timelineLine,
                      { backgroundColor: lineCompleted ? theme.primary : theme.border },
                    ]}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.timelineLabel,
                  {
                    color: completed ? theme.text : theme.textSecondary,
                    fontWeight: active ? '800' : '500',
                  },
                ]}
              >
                {step}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderOrderItemCard = ({ item }: { item: Order }) => {
    const quantityCount = item.items.reduce((sum, i) => sum + i.quantity, 0);

    return (
      <Card style={styles.orderCard} onPress={() => setSelectedOrder(item)}>
        <View style={styles.cardHeader}>
          <Text style={[styles.orderIdText, { color: theme.text }]}>Order #{item.id.slice(-6).toUpperCase()}</Text>
          <Badge label={item.status} variant={getStatusVariant(item.status)} />
        </View>
        <Text style={[styles.orderDate, { color: theme.textSecondary }]}>
          Placed on {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        
        {/* Short Item Preview */}
        <View style={[styles.itemsPreview, { borderTopColor: theme.border, borderBottomColor: theme.border }]}>
          <Text numberOfLines={1} style={[styles.previewText, { color: theme.text }]}>
            {item.items[0]?.name} {item.items.length > 1 ? `and ${item.items.length - 1} other items` : ''}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={{ color: theme.textSecondary }}>{quantityCount} items</Text>
          <Text style={[styles.totalAmount, { color: theme.primary }]}>Total: ${item.totalAmount}</Text>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Orders</Text>
      </View>

      <FlatList
        data={orders}
        renderItem={renderOrderItemCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="archive" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No orders found. You haven't made any purchases yet.
            </Text>
          </View>
        }
      />

      {/* Order Tracking Details Modal */}
      <Modal visible={selectedOrder !== null} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Order Details</Text>
              <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                <Icon name="x" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            {selectedOrder && (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.orderMetaBox}>
                  <Text style={[styles.modalOrderId, { color: theme.text }]}>
                    ID: {selectedOrder.id.toUpperCase()}
                  </Text>
                  <Text style={{ color: theme.textSecondary }}>
                    Placed: {new Date(selectedOrder.createdAt).toLocaleString()}
                  </Text>
                </View>

                {/* Tracking Progress */}
                <Text style={[styles.sectionHeading, { color: theme.text }]}>Track Shipment</Text>
                {renderStatusTimeline(selectedOrder)}

                {/* Items Summary */}
                <Text style={[styles.sectionHeading, { color: theme.text }]}>Items Details</Text>
                <View style={[styles.itemsBox, { borderColor: theme.border }]}>
                  {selectedOrder.items.map((it) => (
                    <View key={it.productId} style={styles.summaryItemRow}>
                      <Text numberOfLines={1} style={[styles.summaryItemName, { color: theme.text }]}>
                        {it.name}
                      </Text>
                      <Text style={[styles.summaryItemQty, { color: theme.textSecondary }]}>
                        x{it.quantity}
                      </Text>
                      <Text style={[styles.summaryItemPrice, { color: theme.text }]}>
                        ${it.price * it.quantity}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Shipping summary */}
                <Text style={[styles.sectionHeading, { color: theme.text }]}>Shipping Address</Text>
                <Card style={styles.metaCard}>
                  <Text style={{ color: theme.text }}>
                    {selectedOrder.shippingAddress.street}
                  </Text>
                  <Text style={{ color: theme.text }}>
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.zipCode}
                  </Text>
                  <Text style={{ color: theme.text }}>
                    {selectedOrder.shippingAddress.country}
                  </Text>
                </Card>

                {/* Payment summary */}
                <Text style={[styles.sectionHeading, { color: theme.text }]}>Payment & Summary</Text>
                <Card style={styles.metaCard}>
                  <View style={styles.detailsRow}>
                    <Text style={{ color: theme.textSecondary }}>Method:</Text>
                    <Text style={{ color: theme.text, fontWeight: '600' }}>{selectedOrder.paymentMethod}</Text>
                  </View>
                  <View style={[styles.detailsRow, { marginTop: 8 }]}>
                    <Text style={{ color: theme.textSecondary }}>Grand Total:</Text>
                    <Text style={[styles.totalAmountText, { color: theme.primary }]}>${selectedOrder.totalAmount}</Text>
                  </View>
                </Card>
                
                <Button
                  title="Close Details"
                  onPress={() => setSelectedOrder(null)}
                  variant="outline"
                  style={styles.closeBtn}
                />
              </ScrollView>
            )}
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
    paddingBottom: 40,
  },
  orderCard: {
    marginBottom: 16,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  orderIdText: {
    fontSize: 15,
    fontWeight: '800',
  },
  orderDate: {
    fontSize: 12,
    marginBottom: 12,
  },
  itemsPreview: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 10,
    marginBottom: 12,
  },
  previewText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    height: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  modalScroll: {
    flex: 1,
    paddingHorizontal: 24,
  },
  orderMetaBox: {
    marginBottom: 20,
  },
  modalOrderId: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 12,
  },
  timelineContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginVertical: 10,
  },
  timelineStepContainer: {
    alignItems: 'center',
    flex: 1,
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    width: '100%',
    justifyContent: 'center',
  },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  timelineLine: {
    height: 3,
    position: 'absolute',
    left: '50%',
    width: '100%',
    zIndex: 1,
  },
  timelineLabel: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
  itemsBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  summaryItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItemName: {
    flex: 1.5,
    fontSize: 13,
  },
  summaryItemQty: {
    flex: 0.5,
    textAlign: 'center',
    fontSize: 13,
  },
  summaryItemPrice: {
    flex: 0.7,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
  },
  metaCard: {
    padding: 14,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalAmountText: {
    fontSize: 15,
    fontWeight: '800',
  },
  closeBtn: {
    marginVertical: 30,
  },
});

export default OrderHistoryScreen;
