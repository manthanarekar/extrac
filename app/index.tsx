import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useExpenses } from '@/hooks/useExpenses';

export default function Index() {
  const { data, loading } = useExpenses();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-paper dark:bg-zinc-950">
        <ActivityIndicator />
      </View>
    );
  }

  return <Redirect href={data.profile ? '/(tabs)/dashboard' : '/setup'} />;
}
