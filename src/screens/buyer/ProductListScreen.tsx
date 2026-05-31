import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useProductStore } from '../../store/productStore';
import { useWishlistStore } from '../../store/wishlistStore';
import { Icon } from '../../components/Icon';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { CATEGORIES, BRANDS, Product } from '../../constants/mockData';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { BuyerHomeStackParamList } from '../../navigation/types';

interface ProductListScreenProps {
  navigation: NativeStackNavigationProp<BuyerHomeStackParamList, 'ProductList'>;
  route: RouteProp<BuyerHomeStackParamList, 'ProductList'>;
}

export const ProductListScreen: React.FC<ProductListScreenProps> = ({ navigation, route }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;
  
  const {
    filteredProducts,
    setSearchQuery,
    setSelectedCategory,
    setSelectedBrand,
    setPriceRange,
    setSelectedRating,
    setSortBy,
    applyFilters,
    resetFilters,
    searchQuery,
    selectedCategory,
    selectedBrand,
    priceRange,
    selectedRating,
    sortBy,
  } = useProductStore();

  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [filterVisible, setFilterVisible] = useState(false);

  // Sync route params (if navigates from Category or Search)
  useEffect(() => {
    resetFilters();
    if (route.params?.categoryId) {
      setSelectedCategory(route.params.categoryId);
    }
    if (route.params?.searchQuery) {
      setSearchQuery(route.params.searchQuery);
    }
    applyFilters();
  }, [route.params]);

  const handleApplyFilters = () => {
    applyFilters();
    setFilterVisible(false);
  };

  const handleClearFilters = () => {
    resetFilters();
    setFilterVisible(false);
  };

  const renderProductItem = ({ item }: { item: Product }) => {
    const discounted = !!item.discountPrice;
    const wishlisted = isInWishlist(item.id);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        style={styles.cardContainer}
      >
        <Card style={styles.productCard}>
          <TouchableOpacity
            style={[styles.wishlistIcon, { backgroundColor: isDarkMode ? '#1E293B' : '#F1F5F9' }]}
            onPress={() => toggleWishlist(item)}
          >
            <Icon
              name="heart"
              size={15}
              color={wishlisted ? theme.danger : theme.textSecondary}
              style={wishlisted && { fill: theme.danger }}
            />
          </TouchableOpacity>

          <Image source={{ uri: item.images[0] }} style={styles.image} resizeMode="contain" />

          <Text numberOfLines={1} style={[styles.brandText, { color: theme.textSecondary }]}>
            {item.brand}
          </Text>
          <Text numberOfLines={1} style={[styles.nameText, { color: theme.text }]}>
            {item.name}
          </Text>

          <View style={styles.ratingContainer}>
            <Icon name="star" size={12} color={theme.star} style={{ fill: theme.star }} />
            <Text style={[styles.ratingText, { color: theme.text }]}>{item.rating}</Text>
          </View>

          <View style={styles.priceContainer}>
            {discounted ? (
              <View style={styles.priceRow}>
                <Text style={[styles.discountPrice, { color: theme.primary }]}>
                  ${item.discountPrice}
                </Text>
                <Text style={styles.originalPrice}>${item.price}</Text>
              </View>
            ) : (
              <Text style={[styles.price, { color: theme.text }]}>${item.price}</Text>
            )}
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.circleBtn, { borderColor: theme.border }]}
        >
          <Icon name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Products</Text>
        <TouchableOpacity
          onPress={() => setFilterVisible(true)}
          style={[styles.circleBtn, { borderColor: theme.border }]}
        >
          <Icon name="sliders" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Sorting Quick Bar */}
      <View style={[styles.sortingContainer, { borderBottomColor: theme.border }]}>
        <Text style={[styles.resultsText, { color: theme.textSecondary }]}>
          {filteredProducts.length} Results
        </Text>
        
        <View style={styles.sortRow}>
          <Icon name="bar-chart-2" size={14} color={theme.primary} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortOptions}>
            {(['featured', 'priceAsc', 'priceDesc', 'rating'] as const).map((opt) => {
              const active = sortBy === opt;
              const label = opt === 'featured' ? 'Featured' : opt === 'priceAsc' ? 'Price: Low' : opt === 'priceDesc' ? 'Price: High' : 'Top Rated';
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() => {
                    setSortBy(opt);
                    applyFilters();
                  }}
                  style={[styles.sortPill, active && { backgroundColor: theme.primaryLight }]}
                >
                  <Text style={[styles.sortPillText, { color: active ? theme.primary : theme.textSecondary, fontWeight: active ? '700' : '500' }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Products Grid */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="info" size={48} color={theme.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No products found matching your filters.
            </Text>
            <Button title="Reset Filters" onPress={handleClearFilters} style={styles.resetBtn} />
          </View>
        }
      />

      {/* Filter Sidebar Modal */}
      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Filters</Text>
              <TouchableOpacity onPress={() => setFilterVisible(false)}>
                <Icon name="x" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.filterScroll} showsVerticalScrollIndicator={false}>
              {/* Category Filter */}
              <Text style={[styles.filterHeading, { color: theme.text }]}>Category</Text>
              <View style={styles.filterGroup}>
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setSelectedCategory(cat.id)}
                      style={[styles.filterPill, { backgroundColor: active ? theme.primary : isDarkMode ? '#1E293B' : '#E2E8F0' }]}
                    >
                      <Text style={[styles.filterPillText, { color: active ? '#FFFFFF' : theme.text }]}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Brand Filter */}
              <Text style={[styles.filterHeading, { color: theme.text }]}>Brand</Text>
              <View style={styles.filterGroup}>
                <TouchableOpacity
                  onPress={() => setSelectedBrand('all')}
                  style={[styles.filterPill, { backgroundColor: selectedBrand === 'all' ? theme.primary : isDarkMode ? '#1E293B' : '#E2E8F0' }]}
                >
                  <Text style={[styles.filterPillText, { color: selectedBrand === 'all' ? '#FFFFFF' : theme.text }]}>
                    All Brands
                  </Text>
                </TouchableOpacity>
                {BRANDS.map((br) => {
                  const active = selectedBrand === br;
                  return (
                    <TouchableOpacity
                      key={br}
                      onPress={() => setSelectedBrand(br)}
                      style={[styles.filterPill, { backgroundColor: active ? theme.primary : isDarkMode ? '#1E293B' : '#E2E8F0' }]}
                    >
                      <Text style={[styles.filterPillText, { color: active ? '#FFFFFF' : theme.text }]}>
                        {br}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Price Filter (Presets) */}
              <Text style={[styles.filterHeading, { color: theme.text }]}>Price Range</Text>
              <View style={styles.filterGroup}>
                {[
                  { label: 'Under $100', range: [0, 100] },
                  { label: '$100 - $500', range: [100, 500] },
                  { label: '$500 - $1500', range: [500, 1500] },
                  { label: 'Over $1500', range: [1500, 5000] },
                ].map((pOpt) => {
                  const active = priceRange[0] === pOpt.range[0] && priceRange[1] === pOpt.range[1];
                  return (
                    <TouchableOpacity
                      key={pOpt.label}
                      onPress={() => setPriceRange(pOpt.range as [number, number])}
                      style={[styles.filterPill, { backgroundColor: active ? theme.primary : isDarkMode ? '#1E293B' : '#E2E8F0' }]}
                    >
                      <Text style={[styles.filterPillText, { color: active ? '#FFFFFF' : theme.text }]}>
                        {pOpt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Rating Filter */}
              <Text style={[styles.filterHeading, { color: theme.text }]}>Minimum Rating</Text>
              <View style={styles.filterGroup}>
                {[null, 4.8, 4.5, 4.0].map((starOpt) => {
                  const active = selectedRating === starOpt;
                  const label = starOpt === null ? 'All Ratings' : `${starOpt}★ & Above`;
                  return (
                    <TouchableOpacity
                      key={label}
                      onPress={() => setSelectedRating(starOpt)}
                      style={[styles.filterPill, { backgroundColor: active ? theme.primary : isDarkMode ? '#1E293B' : '#E2E8F0' }]}
                    >
                      <Text style={[styles.filterPillText, { color: active ? '#FFFFFF' : theme.text }]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* Bottom Actions */}
            <View style={[styles.modalActions, { borderTopColor: theme.border }]}>
              <Button
                title="Clear All"
                onPress={handleClearFilters}
                variant="outline"
                style={styles.modalBtn}
              />
              <Button
                title="Apply Filters"
                onPress={handleApplyFilters}
                variant="gradient"
                style={styles.modalBtn}
              />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  title: {
    fontSize: 20,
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
  sortingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  resultsText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 16,
    gap: 4,
  },
  sortOptions: {
    paddingLeft: 6,
    gap: 4,
  },
  sortPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  sortPillText: {
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  cardContainer: {
    width: '50%',
    padding: 8,
  },
  productCard: {
    padding: 10,
    alignItems: 'center',
    position: 'relative',
  },
  wishlistIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  image: {
    width: '100%',
    height: 100,
    borderRadius: 8,
    marginVertical: 10,
  },
  brandText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
  },
  nameText: {
    fontSize: 13,
    fontWeight: '700',
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3,
    marginBottom: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
  },
  priceContainer: {
    alignSelf: 'flex-start',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '800',
  },
  discountPrice: {
    fontSize: 14,
    fontWeight: '800',
  },
  originalPrice: {
    fontSize: 11,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginVertical: 20,
    lineHeight: 22,
  },
  resetBtn: {
    width: 150,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    height: '75%',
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
  filterScroll: {
    flex: 1,
    paddingHorizontal: 24,
  },
  filterHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
  },
  filterGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
  },
  modalBtn: {
    flex: 1,
  },
});

export default ProductListScreen;
