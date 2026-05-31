import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Image, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useProductStore } from '../../store/productStore';
import { productService } from '../../services/productService';
import { Product } from '../../constants/mockData';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminProductsStackParamList } from '../../navigation/types';

interface ManageProductsScreenProps {
  navigation: NativeStackNavigationProp<AdminProductsStackParamList, 'ManageProducts'>;
}

export const ManageProductsScreen: React.FC<ManageProductsScreenProps> = ({ navigation }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const { products, deleteProduct, fetchProducts } = useProductStore();
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (search.trim()) {
      const q = search.toLowerCase();
      setFiltered(products.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)));
    } else {
      setFiltered(products);
    }
  }, [search, products]);

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await productService.deleteProduct(id);
              deleteProduct(id);
              Alert.alert('Success', 'Product deleted successfully.');
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to delete product.');
            }
          }
        }
      ]
    );
  };

  const renderProductRow = ({ item }: { item: Product }) => {
    const actualPrice = item.discountPrice || item.price;
    const isLowStock = item.stock <= 10;

    return (
      <Card style={styles.productCard}>
        <View style={styles.cardContent}>
          <Image source={{ uri: item.images[0] }} style={styles.thumbnail} resizeMode="contain" />
          
          <View style={styles.metaContainer}>
            <Text numberOfLines={1} style={[styles.nameText, { color: theme.text }]}>
              {item.name}
            </Text>
            <Text style={[styles.brandText, { color: theme.textSecondary }]}>
              {item.brand} • {item.category}
            </Text>
            <Text style={[styles.priceText, { color: theme.primary }]}>
              ${actualPrice} {item.discountPrice && <Text style={styles.oldPrice}>(${item.price})</Text>}
            </Text>
            <View style={styles.stockRow}>
              <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Stock: </Text>
              <Badge
                label={`${item.stock} units`}
                variant={item.stock === 0 ? 'danger' : isLowStock ? 'warning' : 'success'}
              />
            </View>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity
              onPress={() => navigation.navigate('EditProduct', { productId: item.id })}
              style={[styles.actionBtn, { borderColor: theme.border }]}
            >
              <Icon name="edit-2" size={14} color={theme.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleDelete(item.id, item.name)}
              style={[styles.actionBtn, { borderColor: theme.border }]}
            >
              <Icon name="trash-2" size={14} color={theme.danger} />
            </TouchableOpacity>
          </View>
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
        <Text style={[styles.title, { color: theme.text }]}>Manage Products</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('AddProduct')}
          style={[styles.menuBtn, { borderColor: theme.border }]}
        >
          <Icon name="plus" size={20} color={theme.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Filter */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: isDarkMode ? '#151C2C' : '#FFFFFF', borderColor: theme.border }]}>
          <Icon name="search" size={18} color={theme.textSecondary} style={styles.searchIcon} />
          <TextInput
            placeholder="Search items to edit..."
            placeholderTextColor={theme.textSecondary}
            style={[styles.searchInput, { color: theme.text }]}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderProductRow}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="info" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No items in catalog match search parameters.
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
  searchSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  productCard: {
    marginBottom: 12,
    padding: 10,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  metaContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  nameText: {
    fontSize: 14,
    fontWeight: '700',
  },
  brandText: {
    fontSize: 11,
    marginTop: 2,
  },
  priceText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  oldPrice: {
    fontSize: 10,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  actionsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginLeft: 10,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
  },
});

export default ManageProductsScreen;
