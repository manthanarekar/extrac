import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '@/hooks/useExpenses';
import { Category } from '@/types';

const swatches = ['#EF4444', '#2563EB', '#7C3AED', '#EA580C', '#059669', '#0F766E', '#DB2777', '#475569'];
const categoryIcons = [
  'fast-food-outline',
  'bus-outline',
  'bag-outline',
  'receipt-outline',
  'medkit-outline',
  'home-outline',
  'film-outline',
  'school-outline',
  'gift-outline',
  'pricetag-outline',
] as const;

export default function MastersScreen() {
  const { data, addCategory, updateCategory, deleteCategory, addCurrency, addPaymentMethod } = useExpenses();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState(swatches[0]);
  const [categoryIcon, setCategoryIcon] = useState<string>(categoryIcons[0]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [currencyCode, setCurrencyCode] = useState('');
  const [currencySymbol, setCurrencySymbol] = useState('');
  const [currencyName, setCurrencyName] = useState('');
  const [paymentName, setPaymentName] = useState('');

  const saveCategory = async () => {
    if (!categoryName.trim()) return;
    if (editingCategory) {
      await updateCategory({ ...editingCategory, name: categoryName.trim(), color: categoryColor, icon: categoryIcon });
      setEditingCategory(null);
    } else {
      await addCategory({ name: categoryName.trim(), color: categoryColor, icon: categoryIcon });
    }
    setCategoryName('');
    setCategoryColor(swatches[0]);
    setCategoryIcon(categoryIcons[0]);
  };

  const startEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryColor(category.color);
    setCategoryIcon(category.icon);
  };

  const cancelEditCategory = () => {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryColor(swatches[0]);
    setCategoryIcon(categoryIcons[0]);
  };

  const saveCurrency = async () => {
    if (!currencyCode.trim() || !currencySymbol.trim()) {
      Alert.alert('Add Currency', 'Enter a currency code and symbol.');
      return;
    }
    await addCurrency({
      code: currencyCode.trim().toUpperCase(),
      symbol: currencySymbol.trim(),
      name: currencyName.trim() || currencyCode.trim().toUpperCase(),
    });
    setCurrencyCode('');
    setCurrencySymbol('');
    setCurrencyName('');
  };

  const savePaymentMethod = async () => {
    if (!paymentName.trim()) return;
    await addPaymentMethod({ name: paymentName.trim() });
    setPaymentName('');
  };

  return (
    <SafeAreaView className="flex-1 bg-paper dark:bg-zinc-950">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, paddingTop: 16 }}
        >
          <Animated.View entering={FadeIn.duration(500)}>
            <Text className="text-3xl font-bold text-ink dark:text-zinc-50">Masters</Text>
            <Text className="mt-1 text-sm text-muted dark:text-zinc-400">
              Manage categories, currencies & payment methods.
            </Text>
          </Animated.View>

          {/* Categories */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(500)}
            className="mt-6 rounded-2xl border border-line bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-950">
                <Ionicons name="pricetag" size={15} color={isDark ? '#A78BFA' : '#7C3AED'} />
              </View>
              <Text className="text-lg font-bold text-ink dark:text-zinc-50">
                {editingCategory ? `Editing: ${editingCategory.name}` : 'Category'}
              </Text>
            </View>

            <TextInput
              value={categoryName}
              onChangeText={setCategoryName}
              placeholder="Category name"
              placeholderTextColor="#9CA3AF"
              returnKeyType="done"
              className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />

            <Text className="mb-3 mt-4 text-sm font-semibold text-ink dark:text-zinc-100">Color</Text>
            <View className="flex-row flex-wrap gap-3">
              {swatches.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setCategoryColor(color)}
                  style={{ backgroundColor: color }}
                  className={`h-10 w-10 rounded-full border-4 ${
                    categoryColor === color
                      ? 'border-ink dark:border-zinc-200'
                      : 'border-transparent'
                  }`}
                />
              ))}
            </View>

            <Text className="mb-3 mt-4 text-sm font-semibold text-ink dark:text-zinc-100">Icon</Text>
            <View className="flex-row flex-wrap gap-2">
              {categoryIcons.map((icon) => (
                <Pressable
                  key={icon}
                  onPress={() => setCategoryIcon(icon)}
                  className={`h-11 w-11 items-center justify-center rounded-full border ${
                    categoryIcon === icon
                      ? 'border-ink bg-ink dark:border-zinc-50 dark:bg-zinc-50'
                      : 'border-line bg-paper dark:border-zinc-700 dark:bg-zinc-950'
                  }`}
                >
                  <Ionicons
                    name={icon as never}
                    size={20}
                    color={categoryIcon === icon ? (isDark ? '#18181B' : '#FFFFFF') : '#6B7280'}
                  />
                </Pressable>
              ))}
            </View>

            <View className="mt-4 flex-row gap-2">
              {editingCategory ? (
                <Pressable
                  onPress={cancelEditCategory}
                  className="flex-1 rounded-2xl border border-line bg-paper py-3 dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <Text className="text-center font-bold text-muted dark:text-zinc-400">Cancel</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={saveCategory} className="flex-1 rounded-2xl bg-ink py-3 dark:bg-zinc-50">
                <Text className="text-center font-bold text-white dark:text-zinc-950">
                  {editingCategory ? 'Update Category' : 'Add Category'}
                </Text>
              </Pressable>
            </View>

            {data.categories.length > 0 && (
              <View className="mt-5">
                <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted dark:text-zinc-500">
                  Saved Categories
                </Text>
                {data.categories.map((category) => (
                  <View
                    key={category.id}
                    className="mb-2 flex-row items-center rounded-xl border border-line bg-paper p-3 dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <View
                      className="mr-3 h-9 w-9 items-center justify-center rounded-full"
                      style={{ backgroundColor: category.color }}
                    >
                      <Ionicons name={category.icon as never} size={17} color="#FFFFFF" />
                    </View>
                    <Text className="flex-1 font-semibold text-ink dark:text-zinc-50">{category.name}</Text>
                    <Pressable
                      onPress={() => startEditCategory(category)}
                      className="mr-2 rounded-lg bg-sky-100 px-3 py-1.5 dark:bg-sky-950"
                    >
                      <Text className="text-xs font-bold text-sky-700 dark:text-sky-400">Edit</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => deleteCategory(category.id)}
                      className="rounded-lg bg-red-100 px-3 py-1.5 dark:bg-red-950"
                    >
                      <Text className="text-xs font-bold text-red-600 dark:text-red-400">Delete</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>

          {/* Currency */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            className="mt-5 rounded-2xl border border-line bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
                <Ionicons name="cash" size={15} color={isDark ? '#34D399' : '#059669'} />
              </View>
              <Text className="text-lg font-bold text-ink dark:text-zinc-50">Currency</Text>
            </View>

            {data.currencies.length > 0 && (
              <View className="mb-4 flex-row flex-wrap gap-2">
                {data.currencies.map((currency) => (
                  <View
                    key={currency.id}
                    className="rounded-full border border-line bg-paper px-4 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <Text className="font-semibold text-ink dark:text-zinc-50">
                      {currency.code} {currency.symbol}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={{ gap: 10 }}>
              <TextInput
                value={currencyCode}
                onChangeText={setCurrencyCode}
                placeholder="Code e.g. GBP"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="characters"
                returnKeyType="next"
                className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
              <TextInput
                value={currencySymbol}
                onChangeText={setCurrencySymbol}
                placeholder="Symbol e.g. £"
                placeholderTextColor="#9CA3AF"
                returnKeyType="next"
                className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
              <TextInput
                value={currencyName}
                onChangeText={setCurrencyName}
                placeholder="Name e.g. British Pound"
                placeholderTextColor="#9CA3AF"
                returnKeyType="done"
                onSubmitEditing={saveCurrency}
                className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </View>
            <Pressable onPress={saveCurrency} className="mt-4 rounded-2xl bg-ink py-3 dark:bg-zinc-50">
              <Text className="text-center font-bold text-white dark:text-zinc-950">Add Currency</Text>
            </Pressable>
          </Animated.View>

          {/* Payment Methods */}
          <Animated.View
            entering={FadeInDown.delay(300).duration(500)}
            className="mt-5 rounded-2xl border border-line bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-sky-100 dark:bg-sky-950">
                <Ionicons name="card" size={15} color={isDark ? '#38BDF8' : '#0284C7'} />
              </View>
              <Text className="text-lg font-bold text-ink dark:text-zinc-50">Payment Methods</Text>
            </View>

            {data.paymentMethods.length > 0 && (
              <View className="mb-4 flex-row flex-wrap gap-2">
                {data.paymentMethods.map((method) => (
                  <View
                    key={method.id}
                    className="rounded-full border border-line bg-paper px-4 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <Text className="font-semibold text-ink dark:text-zinc-50">{method.name}</Text>
                  </View>
                ))}
              </View>
            )}

            <TextInput
              value={paymentName}
              onChangeText={setPaymentName}
              placeholder="e.g. Credit Card"
              placeholderTextColor="#9CA3AF"
              returnKeyType="done"
              onSubmitEditing={savePaymentMethod}
              className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />
            <Pressable onPress={savePaymentMethod} className="mt-4 rounded-2xl bg-ink py-3 dark:bg-zinc-50">
              <Text className="text-center font-bold text-white dark:text-zinc-950">Add Payment Method</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
