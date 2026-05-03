import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Category, Expense, PaymentMethod } from '@/types';
import { formatMoney } from '@/utils/calculations';

type ExpenseCardProps = {
  expense: Expense;
  category?: Category;
  paymentMethod?: PaymentMethod;
  symbol: string;
};

export function ExpenseCard({ expense, category, paymentMethod, symbol }: ExpenseCardProps) {
  return (
    <View className="flex-row items-center rounded-2xl border border-line bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <View
        className="mr-3 h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: category?.color ?? '#CBD5E1' }}
      >
        <Ionicons name={(category?.icon ?? 'pricetag-outline') as never} size={20} color="#FFFFFF" />
      </View>
      <View className="flex-1 pr-2">
        <Text className="text-base font-semibold text-ink dark:text-zinc-50" numberOfLines={1}>
          {expense.title}
        </Text>
        <View className="mt-0.5 flex-row items-center">
          <Text className="text-sm text-muted dark:text-zinc-400">
            {category?.name ?? 'Uncategorized'}
          </Text>
          {paymentMethod && (
            <>
              <Text className="mx-1.5 text-muted dark:text-zinc-600">·</Text>
              <Text className="text-sm text-muted dark:text-zinc-400">{paymentMethod.name}</Text>
            </>
          )}
        </View>
        {expense.note ? (
          <Text className="mt-0.5 text-xs text-muted dark:text-zinc-500" numberOfLines={1}>
            {expense.note}
          </Text>
        ) : null}
      </View>
      <View className="items-end">
        <Text className="text-base font-bold text-ink dark:text-zinc-50">
          {formatMoney(expense.amount, symbol)}
        </Text>
        <Text className="mt-0.5 text-xs text-muted dark:text-zinc-500">
          {new Date(expense.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
        </Text>
      </View>
    </View>
  );
}
