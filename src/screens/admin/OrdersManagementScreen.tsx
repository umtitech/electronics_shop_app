import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert, SafeAreaView, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { orderService } from '../../services/orderService';
import { Order } from '../../constants/mockData';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Badge } from '../../components/Badge';

export const OrdersManagementScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const [orders, setOrders] = useState<Order[]>([]);
  const [filtered, setFiltered] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'All' | Order['status']>('All');

  const fetchAllOrders = async () => {
    try {
      const list = await orderService.getOrders();
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(list);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  useEffect(() => {
    if (activeFilter === 'All') {
      setFiltered(orders);
    } else {
      setFiltered(orders.filter((o) => o.status === activeFilter));
    }
  }, [activeFilter, orders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllOrders();
    setRefreshing(false);
  };

  const handleUpdateStatus = (orderId: string, currentStatus: Order['status']) => {
    const statuses: Order['status'][] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];
    
    Alert.alert(
      'Update Order Status',
      `Choose new status for Order #${orderId.slice(-6).toUpperCase()}:`,
      statuses.map((st) => ({
        text: st,
        style: st === currentStatus ? 'cancel' : 'default',
        onPress: async () => {
          if (st === currentStatus) return;
          try {
            const updated = await orderService.updateOrderStatus(orderId, st);
            setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: st } : o)));
            Alert.alert('Status Updated', `Order status set to ${st}.`);
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to update order status.');
          }
        }
      })),
      { cancelable: true }
    );
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Confirmed': return 'info';
      case 'Shipped': return 'warning';
      case 'Delivered': return 'success';
      default: return 'primary';
    }
  };

  const renderOrderRow = ({ item }: { item: Order }) => {
    const itemCount = item.items.reduce((s, i) => s + i.quantity, 0);

    return (
      <Card style={styles.orderCard}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.orderId, { color: theme.text }]}>
              Order #{item.id.slice(-6).toUpperCase()}
            </Text>
            <Text style={[styles.customerName, { color: theme.textSecondary }]}>
              Customer: {item.userName}
            </Text>
          </View>
          
          <TouchableOpacity onPress={() => handleUpdateStatus(item.id, item.status)}>
            <Badge label={item.status} variant={getStatusColor(item.status)} style={styles.clickableBadge} />
          </TouchableOpacity>
        </View>

        {/* Items Listing Summary */}
        <View style={[styles.itemSummaryBox, { borderTopColor: theme.border, borderBottomColor: theme.border }]}>
          {item.items.map((it) => (
            <View key={it.productId} style={styles.summaryItem}>
              <Text numberOfLines={1} style={[styles.itemName, { color: theme.text }]}>
                {it.name}
              </Text>
              <Text style={{ color: theme.textSecondary }}>x{it.quantity}</Text>
            </View>
          ))}
        </View>

        <View style={styles.cardFooter}>
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>
            Date: {new Date(item.createdAt).toLocaleDateString()}
          </Text>
          <Text style={[styles.amountText, { color: theme.primary }]}>
            Total: ${item.totalAmount}
          </Text>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (navigation.getParent() as any)?.openDrawer()}
          style={[styles.menuBtn, { borderColor: theme.border }]}
        >
          <Icon name="menu" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Orders Console</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollFilters}>
          {(['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered'] as const).map((filter) => {
            const active = activeFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? theme.primary : isDarkMode ? '#151C2C' : '#FFFFFF',
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : theme.text, fontSize: 12, fontWeight: '700' }}>
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderOrderRow}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="archive" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No orders found in this filter list.
            </Text>
          </View>
        }
      />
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
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterSection: {
    marginBottom: 14,
  },
  scrollFilters: {
    paddingHorizontal: 24,
    gap: 8,
  },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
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
    marginBottom: 12,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '800',
  },
  customerName: {
    fontSize: 12,
    marginTop: 2,
  },
  clickableBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  itemSummaryBox: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 6,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 11,
  },
  amountText: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
  },
});

export default OrdersManagementScreen;
