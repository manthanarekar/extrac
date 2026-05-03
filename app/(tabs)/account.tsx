import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useExpenses } from '@/hooks/useExpenses';

export default function AccountScreen() {
  const { data, saveProfile, reset } = useExpenses();
  const { colorScheme, setColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [userName, setUserName] = useState('');
  const [currencyId, setCurrencyId] = useState('inr');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [monthlySavingTarget, setMonthlySavingTarget] = useState('');

  useEffect(() => {
    if (!data.profile) return;
    setUserName(data.profile.userName);
    setCurrencyId(data.profile.currencyId);
    setMonthlyIncome(String(data.profile.monthlyIncome));
    setMonthlySavingTarget(String(data.profile.monthlySavingTarget));
  }, [data.profile]);

  const save = async () => {
    const income = Number(monthlyIncome);
    const savingTarget = Number(monthlySavingTarget);
    if (!userName.trim() || income <= 0 || savingTarget < 0) {
      Alert.alert('Update Account', 'Enter valid account details.');
      return;
    }
    await saveProfile({
      userName: userName.trim(),
      currencyId,
      monthlyIncome: income,
      monthlySavingTarget: savingTarget,
    });
    Alert.alert('Saved', 'Account settings updated.');
  };

  return (
    <SafeAreaView className="flex-1 bg-paper dark:bg-zinc-950">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, paddingTop: 16 }}
        >
          <Animated.View entering={FadeIn.duration(500)}>
            <Text className="text-3xl font-bold text-ink dark:text-zinc-50">Account</Text>
            <Text className="mt-1 text-sm text-muted dark:text-zinc-400">
              Manage your profile and preferences.
            </Text>
          </Animated.View>

          {/* Theme Toggle */}
          <Animated.View
            entering={FadeInDown.delay(100).duration(500)}
            className="mt-6 rounded-2xl border border-line bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950">
                <Ionicons name={isDark ? 'moon' : 'sunny'} size={15} color={isDark ? '#FBBF24' : '#D97706'} />
              </View>
              <Text className="text-base font-bold text-ink dark:text-zinc-50">Appearance</Text>
            </View>
            <View className="flex-row rounded-2xl border border-line bg-paper p-1 dark:border-zinc-700 dark:bg-zinc-950">
              {(['light', 'dark'] as const).map((mode) => (
                <Pressable
                  key={mode}
                  onPress={() => setColorScheme(mode)}
                  className={`flex-1 rounded-xl py-3 ${
                    colorScheme === mode ? 'bg-ink dark:bg-zinc-50' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-center font-bold capitalize ${
                      colorScheme === mode ? 'text-white dark:text-zinc-950' : 'text-ink dark:text-zinc-100'
                    }`}
                  >
                    {mode}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          {/* Profile Settings */}
          <Animated.View
            entering={FadeInDown.delay(180).duration(500)}
            className="mt-4 rounded-2xl border border-line bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <View className="mb-4 flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-sky-100 dark:bg-sky-950">
                <Ionicons name="person" size={15} color={isDark ? '#38BDF8' : '#0284C7'} />
              </View>
              <Text className="text-base font-bold text-ink dark:text-zinc-50">Profile</Text>
            </View>

            <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">User Name</Text>
            <TextInput
              value={userName}
              onChangeText={setUserName}
              placeholderTextColor="#9CA3AF"
              returnKeyType="next"
              className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />

            <Text className="mb-2 mt-4 text-sm font-semibold text-ink dark:text-zinc-100">Currency</Text>
            <View className="flex-row flex-wrap gap-2">
              {data.currencies.map((currency) => (
                <Pressable
                  key={currency.id}
                  onPress={() => setCurrencyId(currency.id)}
                  className={`rounded-full border px-4 py-2 ${
                    currencyId === currency.id
                      ? 'border-ink bg-ink dark:border-zinc-50 dark:bg-zinc-50'
                      : 'border-line bg-paper dark:border-zinc-700 dark:bg-zinc-950'
                  }`}
                >
                  <Text
                    className={
                      currencyId === currency.id
                        ? 'font-bold text-white dark:text-zinc-950'
                        : 'font-bold text-ink dark:text-zinc-50'
                    }
                  >
                    {currency.code} {currency.symbol}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text className="mb-2 mt-4 text-sm font-semibold text-ink dark:text-zinc-100">Monthly Income</Text>
            <TextInput
              value={monthlyIncome}
              onChangeText={setMonthlyIncome}
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
              returnKeyType="next"
              className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />

            <Text className="mb-2 mt-4 text-sm font-semibold text-ink dark:text-zinc-100">Monthly Saving Target</Text>
            <TextInput
              value={monthlySavingTarget}
              onChangeText={setMonthlySavingTarget}
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
              returnKeyType="done"
              onSubmitEditing={save}
              className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
            />

            <Pressable onPress={save} className="mt-5 rounded-2xl bg-ink py-4 dark:bg-zinc-50">
              <Text className="text-center text-base font-bold text-white dark:text-zinc-950">Save Changes</Text>
            </Pressable>
          </Animated.View>

          {/* Danger Zone */}
          <Animated.View entering={FadeInDown.delay(260).duration(500)} className="mt-4">
            <Pressable
              onPress={() => {
                Alert.alert('Reset Local Data', 'This will permanently clear all your tracker data.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Reset', style: 'destructive', onPress: reset },
                ]);
              }}
              className="rounded-2xl border border-red-200 bg-red-50 py-4 dark:border-red-900 dark:bg-red-950"
            >
              <Text className="text-center font-bold text-red-600 dark:text-red-400">Reset Local Data</Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
