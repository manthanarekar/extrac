import { Alert } from 'react-native';
import { AppData, Category, Currency, EMI, Expense, ExpenseNote, PaymentMethod, Profile } from '@/types';
import { getRemainingAmount } from '@/utils/calculations';
import {
  scheduleDailyUsageReminder,
  scheduleEmiReminder,
  sendOverspendingNotification,
} from '@/utils/notifications';
import { useAppData } from '@/store/AppDataContext';

const id = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export function useExpenses() {
  const storage = useAppData();
  const { data, persist } = storage;

  const update = (recipe: (current: AppData) => AppData) => persist(recipe);

  const saveProfile = async (profile: Profile) => {
    const saved = await update((current) => ({ ...current, profile }));
    await scheduleDailyUsageReminder();
    return saved;
  };

  const addExpenseDirect = async (expense: Omit<Expense, 'id'>, notifyOverspending = false) => {
    const savedExpense: Expense = { ...expense, id: id() };
    const saved = await update((current) => ({
      ...current,
      expenses: [savedExpense, ...current.expenses],
    }));
    if (notifyOverspending) await sendOverspendingNotification();
    return saved;
  };

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    const profile = data.profile;
    const wouldExceed =
      profile &&
      getRemainingAmount(
        profile.monthlyIncome,
        profile.monthlySavingTarget,
        [...data.expenses, { ...expense, id: 'preview' }],
      ) < 0;

    if (!wouldExceed) {
      return addExpenseDirect(expense);
    }

    return new Promise<AppData | null>((resolve) => {
      Alert.alert('This expense exceeds your monthly saving goal', 'Save it anyway?', [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
        {
          text: 'Save',
          style: 'destructive',
          onPress: async () => resolve(await addExpenseDirect(expense, true)),
        },
      ]);
    });
  };

  const deleteExpense = (expenseId: string) =>
    update((current) => ({
      ...current,
      expenses: current.expenses.filter((expense) => expense.id !== expenseId),
    }));

  const updateExpense = (expense: Expense) =>
    update((current) => ({
      ...current,
      expenses: current.expenses.map((item) => (item.id === expense.id ? expense : item)),
    }));

  const addEMI = async (emi: Omit<EMI, 'id'>) => {
    const savedEmi: EMI = { ...emi, id: id() };
    const saved = await update((current) => ({ ...current, emis: [savedEmi, ...current.emis] }));
    await scheduleEmiReminder(savedEmi);
    return saved;
  };

  const updateEMI = (emi: EMI) =>
    update((current) => ({
      ...current,
      emis: current.emis.map((item) => (item.id === emi.id ? emi : item)),
    }));

  const deleteEMI = (emiId: string) =>
    update((current) => ({
      ...current,
      emis: current.emis.filter((emi) => emi.id !== emiId),
    }));

  const addNote = (note: Omit<ExpenseNote, 'id' | 'createdAt'>) =>
    update((current) => ({
      ...current,
      notes: [{ ...note, id: id(), createdAt: new Date().toISOString() }, ...current.notes],
    }));

  const deleteNote = (noteId: string) =>
    update((current) => ({
      ...current,
      notes: current.notes.filter((note) => note.id !== noteId),
    }));

  const addCategory = (category: Omit<Category, 'id'>) =>
    update((current) => ({
      ...current,
      categories: [...current.categories, { ...category, id: id() }],
    }));

  const updateCategory = (category: Category) =>
    update((current) => ({
      ...current,
      categories: current.categories.map((item) => (item.id === category.id ? category : item)),
    }));

  const deleteCategory = (categoryId: string) =>
    update((current) => ({
      ...current,
      categories: current.categories.filter((category) => category.id !== categoryId),
      expenses: current.expenses.filter((expense) => expense.categoryId !== categoryId),
    }));

  const addCurrency = (currency: Omit<Currency, 'id'>) =>
    update((current) => ({
      ...current,
      currencies: [...current.currencies, { ...currency, id: id() }],
    }));

  const addPaymentMethod = (paymentMethod: Omit<PaymentMethod, 'id'>) =>
    update((current) => ({
      ...current,
      paymentMethods: [...current.paymentMethods, { ...paymentMethod, id: id() }],
    }));

  return {
    ...storage,
    saveProfile,
    addExpense,
    updateExpense,
    deleteExpense,
    addEMI,
    updateEMI,
    deleteEMI,
    addNote,
    deleteNote,
    addCategory,
    updateCategory,
    deleteCategory,
    addCurrency,
    addPaymentMethod,
  };
}
