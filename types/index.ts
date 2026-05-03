export type Currency = {
  id: string;
  code: string;
  symbol: string;
  name: string;
};

export type Profile = {
  userName: string;
  currencyId: string;
  monthlyIncome: number;
  monthlySavingTarget: number;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  icon: string;
};

export type PaymentMethod = {
  id: string;
  name: string;
};

export type Expense = {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  note: string;
  date: string;
  paymentMethodId?: string;
};

export type EMIStatus = 'Pending' | 'Paid';

export type EMI = {
  id: string;
  name: string;
  totalAmount: number;
  monthlyAmount: number;
  dueDate: string;
  status: EMIStatus;
  paymentMethodId?: string;
};

export type ExpenseNote = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};

export type AppData = {
  profile: Profile | null;
  currencies: Currency[];
  categories: Category[];
  paymentMethods: PaymentMethod[];
  expenses: Expense[];
  emis: EMI[];
  notes: ExpenseNote[];
};
