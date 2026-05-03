import { AppData, EMI, Expense } from '@/types';

export const defaultCurrencies = [
  { id: 'inr', code: 'INR', symbol: '\u20B9', name: 'Indian Rupee' },
  { id: 'usd', code: 'USD', symbol: '$', name: 'US Dollar' },
  { id: 'eur', code: 'EUR', symbol: '\u20AC', name: 'Euro' },
];

export const defaultCategories = [
  { id: 'food', name: 'Food', color: '#EF4444', icon: 'fast-food-outline' },
  { id: 'travel', name: 'Travel', color: '#2563EB', icon: 'bus-outline' },
  { id: 'shopping', name: 'Shopping', color: '#7C3AED', icon: 'bag-outline' },
  { id: 'bills', name: 'Bills', color: '#EA580C', icon: 'receipt-outline' },
  { id: 'health', name: 'Health', color: '#059669', icon: 'medkit-outline' },
];

export const defaultPaymentMethods = [
  { id: 'cash', name: 'Cash' },
  { id: 'bank', name: 'Bank' },
  { id: 'upi', name: 'UPI' },
];

export const defaultAppData: AppData = {
  profile: null,
  currencies: defaultCurrencies,
  categories: defaultCategories,
  paymentMethods: defaultPaymentMethods,
  expenses: [],
  emis: [],
  notes: [],
};

export function isCurrentMonth(date: string) {
  const input = new Date(date);
  const now = new Date();
  return input.getMonth() === now.getMonth() && input.getFullYear() === now.getFullYear();
}

export function getMonthlyExpenses(expenses: Expense[]) {
  return expenses.filter((expense) => isCurrentMonth(expense.date));
}

export function getTotalSpent(expenses: Expense[]) {
  return getMonthlyExpenses(expenses).reduce((sum, expense) => sum + expense.amount, 0);
}

export function getRemainingAmount(income: number, savingTarget: number, expenses: Expense[]) {
  return income - savingTarget - getTotalSpent(expenses);
}

export function isWithinSavingGoal(income: number, savingTarget: number, expenses: Expense[]) {
  return getRemainingAmount(income, savingTarget, expenses) >= 0;
}

export function getLatestExpenses(expenses: Expense[], limit = 10) {
  return [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}

export function getEmiSummary(emis: EMI[]) {
  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);

  return {
    pending: emis.filter((emi) => emi.status === 'Pending').length,
    upcoming: emis.filter((emi) => {
      const due = new Date(emi.dueDate);
      return emi.status === 'Pending' && due >= today && due <= nextWeek;
    }).length,
    paid: emis.filter((emi) => emi.status === 'Paid').length,
  };
}

export function getCurrencySymbol(data: AppData) {
  const currency = data.currencies.find((item) => item.id === data.profile?.currencyId);
  return currency?.symbol ?? '\u20B9';
}

export function formatMoney(amount: number, symbol: string) {
  return `${symbol}${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}
