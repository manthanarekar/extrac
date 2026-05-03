import { Pressable, Text, View } from 'react-native';
import { EMI, PaymentMethod } from '@/types';
import { formatMoney } from '@/utils/calculations';

type EMIItemProps = {
  emi: EMI;
  symbol: string;
  paymentMethod?: PaymentMethod;
  onTogglePaid?: () => void;
};

export function EMIItem({ emi, symbol, paymentMethod, onTogglePaid }: EMIItemProps) {
  const isPaid = emi.status === 'Paid';

  return (
    <View className="rounded-2xl border border-line bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-base font-semibold text-ink dark:text-zinc-50">{emi.name}</Text>
          <Text className="mt-1 text-sm text-muted dark:text-zinc-400">
            Due {new Date(emi.dueDate).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
          </Text>
          <View className="mt-1 flex-row items-center">
            <Text className="text-sm font-semibold text-ink dark:text-zinc-200">
              {formatMoney(emi.monthlyAmount, symbol)}/mo
            </Text>
            <Text className="mx-1.5 text-muted dark:text-zinc-600">·</Text>
            <Text className="text-xs text-muted dark:text-zinc-400">
              Total {formatMoney(emi.totalAmount, symbol)}
            </Text>
          </View>
          {paymentMethod && (
            <Text className="mt-0.5 text-xs text-muted dark:text-zinc-500">{paymentMethod.name}</Text>
          )}
        </View>
        <View
          className={`rounded-full px-3 py-1 ${
            isPaid ? 'bg-emerald-100 dark:bg-emerald-950' : 'bg-amber-100 dark:bg-amber-950'
          }`}
        >
          <Text
            className={`text-xs font-bold ${
              isPaid ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {emi.status}
          </Text>
        </View>
      </View>
      {onTogglePaid ? (
        <Pressable
          onPress={onTogglePaid}
          className={`mt-3 items-center rounded-xl py-2 ${
            isPaid ? 'bg-zinc-100 dark:bg-zinc-800' : 'bg-ink dark:bg-zinc-50'
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              isPaid ? 'text-ink dark:text-zinc-300' : 'text-white dark:text-zinc-950'
            }`}
          >
            {isPaid ? 'Mark as Pending' : 'Mark as Paid'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
