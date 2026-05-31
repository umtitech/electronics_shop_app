import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, SafeAreaView } from 'react-native';
import { COLORS } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useProductStore } from '../../store/productStore';
import { productService } from '../../services/productService';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminProductsStackParamList } from '../../navigation/types';

type EditProductRouteProp = RouteProp<AdminProductsStackParamList, 'EditProduct' | 'AddProduct'>;
type EditProductNavigationProp = NativeStackNavigationProp<AdminProductsStackParamList, 'EditProduct' | 'AddProduct'>;

interface EditProductScreenProps {
  navigation: EditProductNavigationProp;
  route: EditProductRouteProp;
}

const CATEGORY_OPTIONS = ['Mobiles', 'Laptops', 'Audio', 'Wearables', 'Accessories'] as const;

export const EditProductScreen: React.FC<EditProductScreenProps> = ({ navigation, route }) => {
  const isDarkMode = useAuthStore((state) => state.isDarkMode);
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  const productId = route.params?.productId;
  const isEditMode = !!productId;

  const { products, addProduct, editProduct } = useProductStore();
  const [loading, setLoading] = useState(false);

  // Form Fields State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<typeof CATEGORY_OPTIONS[number]>('Mobiles');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditMode && productId) {
      const match = products.find((p) => p.id === productId);
      if (match) {
        setName(match.name);
        setBrand(match.brand);
        setCategory(match.category as any);
        setPrice(match.price.toString());
        setDiscountPrice(match.discountPrice ? match.discountPrice.toString() : '');
        setStock(match.stock.toString());
        setDescription(match.description);
        setImageUrl(match.images[0] || '');
      }
    }
  }, [productId, isEditMode]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Product name is required';
    if (!brand.trim()) newErrors.brand = 'Brand is required';
    if (!price || isNaN(Number(price)) || Number(price) <= 0) newErrors.price = 'Enter a valid price';
    if (discountPrice && (isNaN(Number(discountPrice)) || Number(discountPrice) >= Number(price))) {
      newErrors.discountPrice = 'Discount price must be less than original price';
    }
    if (!stock || isNaN(Number(stock)) || Number(stock) < 0) newErrors.stock = 'Enter valid stock';
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!imageUrl.trim()) newErrors.imageUrl = 'Image URL is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);

    const payload = {
      name,
      brand,
      category,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      stock: Number(stock),
      description,
      images: [imageUrl],
      specs: isEditMode
        ? products.find((p) => p.id === productId)?.specs || { Model: name }
        : { Model: name, Warranty: '1 Year Manufacturer Warranty' }
    };

    try {
      if (isEditMode && productId) {
        const result = await productService.editProduct(productId, payload);
        editProduct(productId, result);
        setLoading(false);
        Alert.alert('Success', 'Product updated successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        const result = await productService.addProduct(payload);
        addProduct(result);
        setLoading(false);
        Alert.alert('Success', 'Product added successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (e: any) {
      setLoading(false);
      Alert.alert('Error', e.message || 'Failed to save product details.');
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
        <Text style={[styles.title, { color: theme.text }]}>
          {isEditMode ? 'Edit Product' : 'Add New Product'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Input
          label="Product Title"
          placeholder="e.g. Sony Bravia 55' TV"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />

        <Input
          label="Brand"
          placeholder="e.g. Sony, Apple, Asus"
          value={brand}
          onChangeText={setBrand}
          error={errors.brand}
        />

        {/* Category selector */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
        <View style={styles.categoryRow}>
          {CATEGORY_OPTIONS.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: active ? theme.primary : isDarkMode ? '#1E293B' : '#E2E8F0',
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : theme.text, fontSize: 12, fontWeight: '600' }}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.formRow}>
          <Input
            label="Price ($)"
            placeholder="999"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            error={errors.price}
            containerStyle={{ flex: 1, marginRight: 10 }}
          />
          
          <Input
            label="Discount Price ($)"
            placeholder="899"
            value={discountPrice}
            onChangeText={setDiscountPrice}
            keyboardType="numeric"
            error={errors.discountPrice}
            containerStyle={{ flex: 1 }}
          />
        </View>

        <Input
          label="Stock Units"
          placeholder="50"
          value={stock}
          onChangeText={setStock}
          keyboardType="numeric"
          error={errors.stock}
        />

        <Input
          label="Image URL"
          placeholder="https://images.unsplash.com/..."
          value={imageUrl}
          onChangeText={setImageUrl}
          error={errors.imageUrl}
          iconName="image"
        />

        <Input
          label="Description"
          placeholder="Describe the product details..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={5}
          inputStyle={{ height: 100, textAlignVertical: 'top' }}
          error={errors.description}
        />

        <Button
          title={isEditMode ? 'Save Changes' : 'Create Product'}
          onPress={handleSave}
          variant="gradient"
          loading={loading}
          style={styles.saveBtn}
        />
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
  title: {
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
    paddingTop: 10,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  categoryPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  formRow: {
    flexDirection: 'row',
  },
  saveBtn: {
    width: '100%',
    marginTop: 20,
  },
});

export default EditProductScreen;
