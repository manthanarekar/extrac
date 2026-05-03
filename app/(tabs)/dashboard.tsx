import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EMIItem } from '@/components/EMIItem';
import { ExpenseCard } from '@/components/ExpenseCard';
import { StatCard } from '@/components/StatCard';
import { useExpenses } from '@/hooks/useExpenses';
import {
  formatMoney,
  getCurrencySymbol,
  getEmiSummary,
  getLatestExpenses,
  getRemainingAmount,
  getTotalSpent,
  isWithinSavingGoal,
} from '@/utils/calculations';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function DashboardScreen() {
  const { data, loading } = useExpenses();

  if (loading || !data.profile) {
    return (
      <View className="flex-1 items-center justify-center bg-paper dark:bg-zinc-950">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const symbol = getCurrencySymbol(data);
  const totalSpent = getTotalSpent(data.expenses);
  const remaining = getRemainingAmount(
    data.profile.monthlyIncome,
    data.profile.monthlySavingTarget,
    data.expenses,
  );
  const withinGoal = isWithinSavingGoal(
    data.profile.monthlyIncome,
    data.profile.monthlySavingTarget,
    data.expenses,
  );
  const latestExpenses = getLatestExpenses(data.expenses);
  const emiSummary = getEmiSummary(data.emis);
  const upcomingEmis = data.emis
    .filter((emi) => emi.status === 'Pending')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  return (
    <SafeAreaView className="flex-1 bg-paper dark:bg-zinc-950">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, paddingTop: 16 }}
      >
        <Animated.View entering={FadeIn.duration(500)}>
          <Text className="text-sm font-semibold text-muted dark:text-zinc-400">
            {getGreeting()}, {data.profile.userName}
          </Text>
          <Text className="mt-1 text-3xl font-bold text-ink dark:text-zinc-50">Dashboard</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(500)} className="mt-5 flex-row gap-3">
          <StatCard label="Total Spent" value={formatMoney(totalSpent, symbol)} tone="blue" />
          <StatCard
            label="Remaining"
            value={formatMoney(remaining, symbol)}
            tone={remaining >= 0 ? 'green' : 'red'}
            helper="Income − savings − spent"
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).duration(500)} className="mt-3">
          <StatCard
            label="Savings Status"
            value={withinGoal ? 'Within Goal' : 'Goal Exceeded'}
            tone={withinGoal ? 'green' : 'red'}
            helper={`Target ${formatMoney(data.profile.monthlySavingTarget, symbol)}`}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(220).duration(500)}>
          <Text className="mt-7 text-lg font-bold text-ink dark:text-zinc-50">EMI Summary</Text>
          <View className="mt-3 flex-row gap-3">
            <StatCard label="Pending" value={`${emiSummary.pending}`} />
            <StatCard label="Upcoming" value={`${emiSummary.upcoming}`} tone="blue" />
            <StatCard label="Paid" value={`${emiSummary.paid}`} tone="green" />
          </View>
        </Animated.View>

        {upcomingEmis.length > 0 && (
          <Animated.View entering={FadeInDown.delay(290).duration(500)} className="mt-5" style={{ gap: 12 }}>
            {upcomingEmis.map((emi) => (
              <EMIItem
                key={emi.id}
                emi={emi}
                symbol={symbol}
                paymentMethod={data.paymentMethods.find((m) => m.id === emi.paymentMethodId)}
              />
            ))}
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(350).duration(500)}>
          <Text className="mt-7 text-lg font-bold text-ink dark:text-zinc-50">Latest Expenses</Text>
          <View className="mt-3" style={{ gap: 12 }}>
            {latestExpenses.length ? (
              latestExpenses.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  symbol={symbol}
                  category={data.categories.find((c) => c.id === expense.categoryId)}
                  paymentMethod={data.paymentMethods.find((m) => m.id === expense.paymentMethodId)}
                />
              ))
            ) : (
              <View className="rounded-2xl border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <Text className="text-center text-muted dark:text-zinc-400">No expenses added yet.</Text>
              </View>
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
