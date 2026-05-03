import { Text, View } from 'react-native';

type StatCardProps = {
  label: string;
  value: string;
  tone?: 'neutral' | 'green' | 'red' | 'blue';
  helper?: string;
};

const toneCard = {
  neutral: 'border-line bg-white dark:border-zinc-800 dark:bg-zinc-900',
  green: 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950',
  red: 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950',
  blue: 'border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950',
};

const toneAccent = {
  neutral: 'bg-zinc-400 dark:bg-zinc-600',
  green: 'bg-emerald-500',
  red: 'bg-red-500',
  blue: 'bg-sky-500',
};

const toneValue = {
  neutral: 'text-ink dark:text-zinc-50',
  green: 'text-emerald-700 dark:text-emerald-400',
  red: 'text-red-600 dark:text-red-400',
  blue: 'text-sky-700 dark:text-sky-400',
};

export function StatCard({ label, value, tone = 'neutral', helper }: StatCardProps) {
  return (
    <View className={`flex-1 overflow-hidden rounded-2xl border ${toneCard[tone]}`}>
      <View className={`h-1 w-full ${toneAccent[tone]}`} />
      <View className="p-4">
        <Text className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-zinc-400">
          {label}
        </Text>
        <Text className={`mt-2 text-2xl font-bold ${toneValue[tone]}`}>{value}</Text>
        {helper ? (
          <Text className="mt-1 text-xs text-muted dark:text-zinc-500">{helper}</Text>
        ) : null}
      </View>
    </View>
  );
}
