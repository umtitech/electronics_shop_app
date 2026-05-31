import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, SafeAreaView } from 'react-native';
import { COLORS, GRADIENTS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useProductStore } from '../../store/productStore';
import { orderService } from '../../services/orderService';
import { Order } from '../../constants/mockData';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminDrawerParamList } from '../../navigation/types';

interface DashboardScreenProps {
  navigation: NativeStackNavigationProp<AdminDrawerParamList, 'Dashboard'>;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  const user = useAuthStore((state) => state.user);

  const { products } = useProductStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    ordersCount: 0,
    lowStockCount: 0,
    totalUsers: 3
  });

  const loadDashboardData = async () => {
    try {
      const list = await orderService.getOrders();
      setOrders(list);

      const totalSales = list.reduce((sum, o) => sum + o.totalAmount, 0);
      const lowStockCount = products.filter((p) => p.stock <= 10).length;

      setStats({
        totalSales,
        ordersCount: list.length,
        lowStockCount,
        totalUsers: 4
      });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [products]);

  // Compute sales by category
  const getSalesByCategory = () => {
    const cats = { Mobiles: 0, Laptops: 0, Audio: 0, Wearables: 0, Accessories: 0 };
    orders.forEach((o) => {
      o.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (prod && prod.category in cats) {
          cats[prod.category as keyof typeof cats] += item.price * item.quantity;
        }
      });
    });
    return cats;
  };

  const categorySales = getSalesByCategory();
  const maxSales = Math.max(...Object.values(categorySales), 1);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Console Dashboard</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Welcome, {user?.name || 'Administrator'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => (navigation.getParent() as any)?.openDrawer()}
          style={[styles.menuBtn, { borderColor: theme.border }]}
        >
          <Icon name="menu" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Statistics Panels Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statsCol}>
            <Card variant="gradient" style={styles.statCard}>
              <Icon name="dollar-sign" size={24} color="#FFFFFF" />
              <Text style={styles.statLabel}>Total Sales</Text>
              <Text style={styles.statVal}>${stats.totalSales}</Text>
            </Card>
          </View>
          <View style={styles.statsCol}>
            <Card variant="accent" style={styles.statCard}>
              <Icon name="archive" size={24} color="#FFFFFF" />
              <Text style={styles.statLabel}>Orders Placed</Text>
              <Text style={styles.statVal}>{stats.ordersCount}</Text>
            </Card>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statsCol}>
            <Card style={[styles.statCard, { borderColor: theme.border }]}>
              <Icon name="alert-triangle" size={24} color={theme.danger} />
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Low Stock Items</Text>
              <Text style={[styles.statVal, { color: theme.text }]}>{stats.lowStockCount}</Text>
            </Card>
          </View>
          <View style={styles.statsCol}>
            <Card style={[styles.statCard, { borderColor: theme.border }]}>
              <Icon name="users" size={24} color={theme.primary} />
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Active Accounts</Text>
              <Text style={[styles.statVal, { color: theme.text }]}>{stats.totalUsers}</Text>
            </Card>
          </View>
        </View>

        {/* Category Revenue Distribution Progress Meters */}
        <Text style={[styles.sectionHeading, { color: theme.text }]}>Category Revenue Performance</Text>
        <Card style={styles.categoryCard}>
          {Object.entries(categorySales).map(([cat, val]) => {
            const ratio = val / maxSales;
            return (
              <View key={cat} style={styles.meterRow}>
                <View style={styles.meterHeader}>
                  <Text style={[styles.meterLabel, { color: theme.text }]}>{cat}</Text>
                  <Text style={[styles.meterVal, { color: theme.primary }]}>${val}</Text>
                </View>
                <View style={[styles.progressBarBg, { backgroundColor: isDarkMode ? '#1E293B' : '#E2E8F0' }]}>
                  <View style={[styles.progressBarFill, { backgroundColor: theme.primary, width: `${ratio * 100}%` }]} />
                </View>
              </View>
            );
          })}
        </Card>

        {/* Low Stock Alerts warning */}
        {stats.lowStockCount > 0 && (
          <>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>Low Stock Warning (Under 10 Units)</Text>
            <Card style={styles.stockWarningCard}>
              {products
                .filter((p) => p.stock <= 10)
                .slice(0, 3)
                .map((p) => (
                  <View key={p.id} style={[styles.warningRow, { borderBottomColor: theme.border }]}>
                    <Text numberOfLines={1} style={[styles.warningName, { color: theme.text }]}>
                      {p.name}
                    </Text>
                    <Badge label={`${p.stock} left`} variant="danger" />
                  </View>
                ))}
              <Button
                title="Manage Products Catalog"
                onPress={() => navigation.navigate('ManageProductsStack', { screen: 'ManageProducts' })}
                variant="outline"
                size="small"
                style={styles.warningActionBtn}
              />
            </Card>
          </>
        )}

        {/* Recent Orders table summary */}
        <Text style={[styles.sectionHeading, { color: theme.text }]}>Recent Orders Summary</Text>
        <Card style={styles.recentOrdersCard}>
          {orders.slice(0, 3).map((ord) => (
            <View key={ord.id} style={[styles.orderItemRow, { borderBottomColor: theme.border }]}>
              <View style={styles.orderItemInfo}>
                <Text style={[styles.orderIdText, { color: theme.text }]}>
                  ID: #{ord.id.slice(-6).toUpperCase()}
                </Text>
                <Text style={[styles.orderClientText, { color: theme.textSecondary }]}>
                  {ord.userName} • {ord.items.reduce((s, i) => s + i.quantity, 0)} items
                </Text>
              </View>
              <View style={styles.orderItemActions}>
                <Text style={[styles.orderAmtText, { color: theme.text }]}>${ord.totalAmount}</Text>
                <Badge label={ord.status} variant={ord.status === 'Delivered' ? 'success' : ord.status === 'Shipped' ? 'warning' : 'primary'} style={styles.orderBadge} />
              </View>
            </View>
          ))}
          <Button
            title="Go to Orders Management"
            onPress={() => navigation.navigate('OrdersManagement')}
            variant="outline"
            size="small"
            style={styles.warningActionBtn}
          />
        </Card>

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
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  menuBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statsCol: {
    flex: 1,
  },
  statCard: {
    padding: 16,
    height: 110,
    justifyContent: 'center',
  },
  statLabel: {
    color: '#E2E8F0',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
  statVal: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 12,
  },
  categoryCard: {
    padding: 16,
    gap: 14,
  },
  meterRow: {
    width: '100%',
  },
  meterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  meterLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  meterVal: {
    fontSize: 13,
    fontWeight: '700',
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  stockWarningCard: {
    padding: 16,
  },
  warningRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  warningName: {
    fontSize: 13,
    fontWeight: '600',
    flex: 0.8,
  },
  warningActionBtn: {
    marginTop: 14,
  },
  recentOrdersCard: {
    padding: 16,
  },
  orderItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  orderItemInfo: {
    flex: 1.2,
  },
  orderIdText: {
    fontSize: 13,
    fontWeight: '700',
  },
  orderClientText: {
    fontSize: 11,
    marginTop: 3,
  },
  orderItemActions: {
    flex: 0.8,
    alignItems: 'flex-end',
  },
  orderAmtText: {
    fontSize: 13,
    fontWeight: '700',
  },
  orderBadge: {
    marginTop: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
});

export default DashboardScreen;
