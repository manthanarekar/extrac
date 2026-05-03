import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { AppData } from '@/types';
import { defaultAppData } from '@/utils/calculations';

const STORAGE_KEY = 'expense-tracker:data:v1';

function normalizeData(value: Partial<AppData> | null): AppData {
  const normalized: AppData = {
    ...defaultAppData,
    ...value,
    currencies: value?.currencies?.length ? value.currencies : defaultAppData.currencies,
    categories: value?.categories?.length ? value.categories : defaultAppData.categories,
    paymentMethods: value?.paymentMethods?.length
      ? value.paymentMethods
      : defaultAppData.paymentMethods,
  };

  return {
    ...normalized,
    categories: normalized.categories.map((category) => ({
      ...category,
      icon: category.icon ?? 'pricetag-outline',
    })),
    expenses: normalized.expenses.map((expense) => ({
      ...expense,
      title: expense.title ?? 'Expense',
    })),
  };
}

export function useStorage() {
  const [data, setData] = useState<AppData>(defaultAppData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as Partial<AppData>) : null;
        if (mounted) setData(normalizeData(parsed));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(async (next: AppData | ((current: AppData) => AppData)) => {
    const resolved = typeof next === 'function' ? next(data) : next;
    const normalized = normalizeData(resolved);
    setData(normalized);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  }, [data]);

  const reset = useCallback(async () => {
    setData(defaultAppData);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return { data, loading, persist, reset };
}
