import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '@/hooks/useExpenses';

export default function SetupScreen() {
  const { data, saveProfile } = useExpenses();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [userName, setUserName] = useState('');
  const [currencyId, setCurrencyId] = useState('inr');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [monthlySavingTarget, setMonthlySavingTarget] = useState('');

  const onSave = async () => {
    const income = Number(monthlyIncome);
    const savingTarget = Number(monthlySavingTarget);
    if (!userName.trim() || income <= 0 || savingTarget < 0) {
      Alert.alert('Complete Setup', 'Enter your name, monthly income, and saving target.');
      return;
    }
    await saveProfile({
      userName: userName.trim(),
      currencyId,
      monthlyIncome: income,
      monthlySavingTarget: savingTarget,
    });
    router.replace('/(tabs)/dashboard');
  };

  return (
    <SafeAreaView className="flex-1 bg-paper dark:bg-zinc-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 }}
        >
          <Animated.View
            entering={FadeIn.duration(700)}
            style={{ marginTop: 52, alignItems: 'center', marginBottom: 40 }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
                backgroundColor: isDark ? '#F9FAFB' : '#111827',
              }}
            >
              <Ionicons name="wallet" size={38} color={isDark ? '#111827' : '#FFFFFF'} />
            </View>
            <Text style={{ fontSize: 28, fontWeight: '800', color: isDark ? '#F9FAFB' : '#111827' }}>
              Expense Tracker
            </Text>
            <Text style={{ marginTop: 8, fontSize: 15, color: '#9CA3AF', textAlign: 'center', lineHeight: 22 }}>
              Set up your monthly plan to start tracking your finances.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).duration(500)}>
            <View style={{ gap: 16 }}>
              <View>
                <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Your Name</Text>
                <TextInput
                  value={userName}
                  onChangeText={setUserName}
                  placeholder="e.g. Alex"
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="next"
                  className="rounded-2xl border border-line bg-white px-4 py-4 text-base text-ink dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </View>

              <View>
                <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Currency</Text>
                <View className="flex-row gap-2">
                  {data.currencies.map((currency) => (
                    <Pressable
                      key={currency.id}
                      onPress={() => setCurrencyId(currency.id)}
                      className={`flex-1 rounded-2xl border px-3 py-3 ${
                        currencyId === currency.id
                          ? 'border-ink bg-ink dark:border-zinc-50 dark:bg-zinc-50'
                          : 'border-line bg-white dark:border-zinc-800 dark:bg-zinc-900'
                      }`}
                    >
                      <Text
                        className={`text-center font-semibold ${
                          currencyId === currency.id
                            ? 'text-white dark:text-zinc-950'
                            : 'text-ink dark:text-zinc-100'
                        }`}
                      >
                        {currency.code} {currency.symbol}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View>
                <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Monthly Income</Text>
                <TextInput
                  value={monthlyIncome}
                  onChangeText={setMonthlyIncome}
                  keyboardType="numeric"
                  placeholder="50000"
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="next"
                  className="rounded-2xl border border-line bg-white px-4 py-4 text-base text-ink dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </View>

              <View>
                <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Monthly Saving Target</Text>
                <TextInput
                  value={monthlySavingTarget}
                  onChangeText={setMonthlySavingTarget}
                  keyboardType="numeric"
                  placeholder="10000"
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="done"
                  onSubmitEditing={onSave}
                  className="rounded-2xl border border-line bg-white px-4 py-4 text-base text-ink dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).duration(500)} style={{ marginTop: 32 }}>
            <Pressable onPress={onSave} className="rounded-2xl bg-ink py-4 dark:bg-zinc-50">
              <Text className="text-center text-base font-bold text-white dark:text-zinc-950">
                Get Started
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
