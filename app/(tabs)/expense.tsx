import { useState } from 'react';
import { Alert, Dimensions, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EMIItem } from '@/components/EMIItem';
import { ExpenseCard } from '@/components/ExpenseCard';
import { SwipeActionRow } from '@/components/SwipeActionRow';
import { useExpenses } from '@/hooks/useExpenses';
import { EMI, EMIStatus, Expense } from '@/types';
import { getCurrencySymbol } from '@/utils/calculations';

type TopTab = 'Expenses' | 'EMI' | 'Notes';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const today = () => new Date().toISOString().slice(0, 10);

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
  multiline?: boolean;
}) {
  return (
    <View>
      <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        multiline={multiline}
        placeholderTextColor="#9CA3AF"
        className="rounded-2xl border border-line bg-paper px-4 py-3 text-base text-ink dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
      />
    </View>
  );
}

export default function ExpenseScreen() {
  const {
    data,
    addExpense,
    updateExpense,
    deleteExpense,
    addEMI,
    updateEMI,
    deleteEMI,
    addNote,
    deleteNote,
  } = useExpenses();
  const [tab, setTab] = useState<TopTab>('Expenses');
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showEmiModal, setShowEmiModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editingEmi, setEditingEmi] = useState<EMI | null>(null);

  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState(data.categories[0]?.id ?? '');
  const [expensePaymentMethod, setExpensePaymentMethod] = useState(data.paymentMethods[0]?.id ?? '');
  const [expenseNote, setExpenseNote] = useState('');
  const [expenseDate, setExpenseDate] = useState(today());

  const [emiName, setEmiName] = useState('');
  const [emiTotal, setEmiTotal] = useState('');
  const [emiMonthly, setEmiMonthly] = useState('');
  const [emiDueDate, setEmiDueDate] = useState(today());
  const [emiStatus, setEmiStatus] = useState<EMIStatus>('Pending');
  const [emiPaymentMethod, setEmiPaymentMethod] = useState(data.paymentMethods[0]?.id ?? '');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const symbol = getCurrencySymbol(data);

  const resetExpense = () => {
    setEditingExpense(null);
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseCategory(data.categories[0]?.id ?? '');
    setExpensePaymentMethod(data.paymentMethods[0]?.id ?? '');
    setExpenseNote('');
    setExpenseDate(today());
  };

  const openEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseTitle(expense.title);
    setExpenseAmount(String(expense.amount));
    setExpenseCategory(expense.categoryId);
    setExpensePaymentMethod(expense.paymentMethodId ?? data.paymentMethods[0]?.id ?? '');
    setExpenseNote(expense.note);
    setExpenseDate(new Date(expense.date).toISOString().slice(0, 10));
    setShowExpenseModal(true);
  };

  const saveExpense = async () => {
    const amount = Number(expenseAmount);
    if (!expenseTitle.trim() || amount <= 0 || !expenseCategory) {
      Alert.alert('Add Expense', 'Enter a title, valid amount, and category.');
      return;
    }
    const payload = {
      title: expenseTitle.trim(),
      amount,
      categoryId: expenseCategory,
      paymentMethodId: expensePaymentMethod || undefined,
      note: expenseNote.trim(),
      date: new Date(expenseDate).toISOString(),
    };
    if (editingExpense) {
      await updateExpense({ ...payload, id: editingExpense.id });
    } else {
      const saved = await addExpense(payload);
      if (!saved) return;
    }
    resetExpense();
    setShowExpenseModal(false);
  };

  const resetEmi = () => {
    setEditingEmi(null);
    setEmiName('');
    setEmiTotal('');
    setEmiMonthly('');
    setEmiDueDate(today());
    setEmiStatus('Pending');
    setEmiPaymentMethod(data.paymentMethods[0]?.id ?? '');
  };

  const openEditEmi = (emi: EMI) => {
    setEditingEmi(emi);
    setEmiName(emi.name);
    setEmiTotal(String(emi.totalAmount));
    setEmiMonthly(String(emi.monthlyAmount));
    setEmiDueDate(new Date(emi.dueDate).toISOString().slice(0, 10));
    setEmiStatus(emi.status);
    setEmiPaymentMethod(emi.paymentMethodId ?? data.paymentMethods[0]?.id ?? '');
    setShowEmiModal(true);
  };

  const saveEmi = async () => {
    const totalAmount = Number(emiTotal);
    const monthlyAmount = Number(emiMonthly);
    if (!emiName.trim() || totalAmount <= 0 || monthlyAmount <= 0) {
      Alert.alert('Add EMI', 'Enter valid EMI details.');
      return;
    }
    const payload = {
      name: emiName.trim(),
      totalAmount,
      monthlyAmount,
      dueDate: new Date(emiDueDate).toISOString(),
      status: emiStatus,
      paymentMethodId: emiPaymentMethod || undefined,
    };
    if (editingEmi) {
      await updateEMI({ ...payload, id: editingEmi.id });
    } else {
      await addEMI(payload);
    }
    resetEmi();
    setShowEmiModal(false);
  };

  const saveNote = async () => {
    if (!noteTitle.trim() && !noteBody.trim()) return;
    await addNote({ title: noteTitle.trim() || 'Expense note', body: noteBody.trim() });
    setNoteTitle('');
    setNoteBody('');
    setShowNoteModal(false);
  };

  const fabAction = () => {
    if (tab === 'Expenses') { resetExpense(); setShowExpenseModal(true); }
    if (tab === 'EMI') { resetEmi(); setShowEmiModal(true); }
    if (tab === 'Notes') setShowNoteModal(true);
  };

  const renderPaymentPicker = (selected: string, onSelect: (id: string) => void) => (
    <View>
      <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Payment Method</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {data.paymentMethods.map((method) => (
            <Pressable
              key={method.id}
              onPress={() => onSelect(method.id)}
              className={`rounded-full border px-4 py-2 ${
                selected === method.id
                  ? 'border-ink bg-ink dark:border-zinc-50 dark:bg-zinc-50'
                  : 'border-line bg-paper dark:border-zinc-700 dark:bg-zinc-950'
              }`}
            >
              <Text
                className={
                  selected === method.id
                    ? 'text-white dark:text-zinc-950'
                    : 'text-ink dark:text-zinc-100'
                }
              >
                {method.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-paper dark:bg-zinc-950">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100, paddingTop: 16 }}
        >
          <Animated.View entering={FadeIn.duration(500)}>
            <Text className="text-3xl font-bold text-ink dark:text-zinc-50">Expense</Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(80).duration(400)}
            className="mt-5 flex-row rounded-2xl border border-line bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900"
          >
            {(['Expenses', 'EMI', 'Notes'] as TopTab[]).map((item) => (
              <Pressable
                key={item}
                onPress={() => setTab(item)}
                className={`flex-1 rounded-xl py-3 ${
                  tab === item ? 'bg-ink dark:bg-zinc-50' : 'bg-transparent'
                }`}
              >
                <Text
                  className={`text-center text-sm font-bold ${
                    tab === item ? 'text-white dark:text-zinc-950' : 'text-muted dark:text-zinc-400'
                  }`}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).duration(400)} className="mt-5">
            {tab === 'Expenses' &&
              (data.expenses.length ? (
                data.expenses.map((expense) => (
                  <SwipeActionRow
                    key={expense.id}
                    onEdit={() => openEditExpense(expense)}
                    onDelete={() => deleteExpense(expense.id)}
                  >
                    <ExpenseCard
                      expense={expense}
                      symbol={symbol}
                      category={data.categories.find((c) => c.id === expense.categoryId)}
                      paymentMethod={data.paymentMethods.find((m) => m.id === expense.paymentMethodId)}
                    />
                  </SwipeActionRow>
                ))
              ) : (
                <View className="rounded-2xl border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                  <Text className="text-center text-muted dark:text-zinc-400">No expenses yet.</Text>
                </View>
              ))}

            {tab === 'EMI' &&
              (data.emis.length ? (
                data.emis.map((emi) => (
                  <SwipeActionRow
                    key={emi.id}
                    onEdit={() => openEditEmi(emi)}
                    onDelete={() => deleteEMI(emi.id)}
                  >
                    <EMIItem
                      emi={emi}
                      symbol={symbol}
                      paymentMethod={data.paymentMethods.find((m) => m.id === emi.paymentMethodId)}
                      onTogglePaid={() =>
                        updateEMI({ ...emi, status: emi.status === 'Paid' ? 'Pending' : 'Paid' })
                      }
                    />
                  </SwipeActionRow>
                ))
              ) : (
                <View className="rounded-2xl border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                  <Text className="text-center text-muted dark:text-zinc-400">No EMI records yet.</Text>
                </View>
              ))}

            {tab === 'Notes' &&
              (data.notes.length ? (
                data.notes.map((note) => (
                  <View
                    key={note.id}
                    className="mb-3 rounded-2xl border border-line bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <View className="flex-row justify-between gap-3">
                      <View className="flex-1">
                        <Text className="text-base font-bold text-ink dark:text-zinc-50">{note.title}</Text>
                        <Text className="mt-2 text-sm leading-5 text-muted dark:text-zinc-400">{note.body}</Text>
                      </View>
                      <Pressable
                        onPress={() => deleteNote(note.id)}
                        className="rounded-lg bg-red-100 px-3 py-1.5 dark:bg-red-950"
                      >
                        <Text className="text-xs font-bold text-red-600 dark:text-red-400">Delete</Text>
                      </Pressable>
                    </View>
                  </View>
                ))
              ) : (
                <View className="rounded-2xl border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                  <Text className="text-center text-muted dark:text-zinc-400">No notes yet.</Text>
                </View>
              ))}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Pressable
        onPress={fabAction}
        className="absolute bottom-8 right-5 h-16 w-16 items-center justify-center rounded-full bg-ink shadow-lg dark:bg-zinc-50"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <Text className="text-4xl font-light leading-none text-white dark:text-zinc-950">+</Text>
      </Pressable>

      {/* Expense Modal */}
      <Modal visible={showExpenseModal} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}>
            <View
              className="bg-paper dark:bg-zinc-950"
              style={{
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                maxHeight: SCREEN_HEIGHT * 0.9,
              }}
            >
              <View className="border-b border-line px-5 py-4 dark:border-zinc-800">
                <Text className="text-xl font-bold text-ink dark:text-zinc-50">
                  {editingExpense ? 'Edit Expense' : 'Add Expense'}
                </Text>
              </View>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}
              >
                <View style={{ gap: 16 }}>
                  <Field label="Title" value={expenseTitle} onChangeText={setExpenseTitle} placeholder="Groceries, rent…" />
                  <Field label="Amount" value={expenseAmount} onChangeText={setExpenseAmount} keyboardType="numeric" />
                  <View>
                    <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View className="flex-row gap-2">
                        {data.categories.map((category) => (
                          <Pressable
                            key={category.id}
                            onPress={() => setExpenseCategory(category.id)}
                            className={`rounded-full border px-4 py-2 ${
                              expenseCategory === category.id
                                ? 'border-ink bg-ink dark:border-zinc-50 dark:bg-zinc-50'
                                : 'border-line bg-paper dark:border-zinc-700 dark:bg-zinc-950'
                            }`}
                          >
                            <Text
                              className={
                                expenseCategory === category.id
                                  ? 'text-white dark:text-zinc-950'
                                  : 'text-ink dark:text-zinc-100'
                              }
                            >
                              {category.name}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                  {renderPaymentPicker(expensePaymentMethod, setExpensePaymentMethod)}
                  <Field label="Note" value={expenseNote} onChangeText={setExpenseNote} placeholder="Optional detail" />
                  <Field label="Date" value={expenseDate} onChangeText={setExpenseDate} placeholder="YYYY-MM-DD" />
                </View>
              </ScrollView>
              <View className="flex-row gap-3 px-5 pb-8 pt-4">
                <Pressable
                  onPress={() => { resetExpense(); setShowExpenseModal(false); }}
                  className="flex-1 rounded-2xl border border-line bg-paper py-4 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <Text className="text-center font-bold text-ink dark:text-zinc-50">Cancel</Text>
                </Pressable>
                <Pressable onPress={saveExpense} className="flex-1 rounded-2xl bg-ink py-4 dark:bg-zinc-50">
                  <Text className="text-center font-bold text-white dark:text-zinc-950">Save</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* EMI Modal */}
      <Modal visible={showEmiModal} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}>
            <View
              className="bg-paper dark:bg-zinc-950"
              style={{
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                maxHeight: SCREEN_HEIGHT * 0.9,
              }}
            >
              <View className="border-b border-line px-5 py-4 dark:border-zinc-800">
                <Text className="text-xl font-bold text-ink dark:text-zinc-50">
                  {editingEmi ? 'Edit EMI' : 'Add EMI'}
                </Text>
              </View>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}
              >
                <View style={{ gap: 16 }}>
                  <Field label="Name" value={emiName} onChangeText={setEmiName} />
                  <Field label="Total Amount" value={emiTotal} onChangeText={setEmiTotal} keyboardType="numeric" />
                  <Field label="Monthly Amount" value={emiMonthly} onChangeText={setEmiMonthly} keyboardType="numeric" />
                  <Field label="Due Date" value={emiDueDate} onChangeText={setEmiDueDate} placeholder="YYYY-MM-DD" />
                  {renderPaymentPicker(emiPaymentMethod, setEmiPaymentMethod)}
                  <View>
                    <Text className="mb-2 text-sm font-semibold text-ink dark:text-zinc-100">Status</Text>
                    <View className="flex-row gap-2">
                      {(['Pending', 'Paid'] as EMIStatus[]).map((status) => (
                        <Pressable
                          key={status}
                          onPress={() => setEmiStatus(status)}
                          className={`flex-1 rounded-2xl py-3 ${
                            emiStatus === status
                              ? 'bg-ink dark:bg-zinc-50'
                              : 'border border-line bg-paper dark:border-zinc-700 dark:bg-zinc-950'
                          }`}
                        >
                          <Text
                            className={`text-center font-bold ${
                              emiStatus === status
                                ? 'text-white dark:text-zinc-950'
                                : 'text-ink dark:text-zinc-50'
                            }`}
                          >
                            {status}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </View>
              </ScrollView>
              <View className="flex-row gap-3 px-5 pb-8 pt-4">
                <Pressable
                  onPress={() => { resetEmi(); setShowEmiModal(false); }}
                  className="flex-1 rounded-2xl border border-line bg-paper py-4 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <Text className="text-center font-bold text-ink dark:text-zinc-50">Cancel</Text>
                </Pressable>
                <Pressable onPress={saveEmi} className="flex-1 rounded-2xl bg-ink py-4 dark:bg-zinc-50">
                  <Text className="text-center font-bold text-white dark:text-zinc-950">Save</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Note Modal */}
      <Modal visible={showNoteModal} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}>
            <View
              className="bg-paper dark:bg-zinc-950"
              style={{
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                maxHeight: SCREEN_HEIGHT * 0.7,
              }}
            >
              <View className="border-b border-line px-5 py-4 dark:border-zinc-800">
                <Text className="text-xl font-bold text-ink dark:text-zinc-50">Add Note</Text>
              </View>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}
              >
                <View style={{ gap: 16 }}>
                  <Field label="Title" value={noteTitle} onChangeText={setNoteTitle} />
                  <Field label="Note" value={noteBody} onChangeText={setNoteBody} multiline />
                </View>
              </ScrollView>
              <View className="flex-row gap-3 px-5 pb-8 pt-4">
                <Pressable
                  onPress={() => setShowNoteModal(false)}
                  className="flex-1 rounded-2xl border border-line bg-paper py-4 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <Text className="text-center font-bold text-ink dark:text-zinc-50">Cancel</Text>
                </Pressable>
                <Pressable onPress={saveNote} className="flex-1 rounded-2xl bg-ink py-4 dark:bg-zinc-50">
                  <Text className="text-center font-bold text-white dark:text-zinc-950">Save</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
