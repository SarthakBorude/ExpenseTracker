import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const EXPENSES_KEY = '@expenses_tracker';
const INCOME_KEY = '@monthly_income';

export default function HomeScreen() {
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [income, setIncome] = useState(20000);

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
  const balance = income - totalExpense;

  const params = useLocalSearchParams();

  // Load expenses from AsyncStorage
  const loadExpenses = useCallback(async () => {
    try {
      const storedExpenses = await AsyncStorage.getItem(EXPENSES_KEY);
      if (storedExpenses) {
        setExpenses(JSON.parse(storedExpenses));
      }
      
      // Also load income
      const storedIncome = await AsyncStorage.getItem(INCOME_KEY);
      if (storedIncome) {
        setIncome(Number(storedIncome));
      } else {
        setIncome(20000); // default
      }
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load expenses on mount and when screen focuses
  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [loadExpenses])
  );

  // Save expenses to AsyncStorage
  const saveExpenses = useCallback(async (newExpenses: any[]) => {
    try {
      await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(newExpenses));
    } catch (error) {
      console.error('Failed to save expenses:', error);
    }
  }, []);

  // Handle new expense from params
  useEffect(() => {
    if (!params?.id || !params?.title || !params?.amount) return;

    const parsedAmount = Number(params.amount);
    if (isNaN(parsedAmount)) return;

    setExpenses(prev => {
      // Check if this is an edit (expense with id already exists)
      const existingIndex = prev.findIndex(e => e.id === params.id);
      
      if (existingIndex !== -1) {
        // Update existing expense
        const updated = [...prev];
        updated[existingIndex] = {
          id: params.id as string,
          title: params.title as string,
          amount: parsedAmount,
          date: params.date as string,
          time: params.time as string,
          note: params.note as string,
        };
        saveExpenses(updated);
        return updated;
      } else {
        // Add new expense
        const newExpense = {
          id: params.id as string,
          title: params.title as string,
          amount: parsedAmount,
          date: params.date as string,
          time: params.time as string,
          note: params.note as string,
        };
        
        const updated = [newExpense, ...prev];
        saveExpenses(updated);
        return updated;
      }
    });

    // Clear params after adding/editing
    setTimeout(() => {
      router.setParams({
        id: undefined,
        title: undefined,
        amount: undefined,
        date: undefined,
        time: undefined,
        note: undefined,
      });
    }, 100);
  }, [params?.id, saveExpenses]);

  // Delete expense
  const handleDeleteExpense = (id: string) => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: () => {
            setExpenses(prev => {
              const updated = prev.filter(e => e.id !== id);
              saveExpenses(updated);
              return updated;
            });
          },
          style: 'destructive',
        },
      ]
    );
  };

  // Edit expense
  const handleEditExpense = (expense: any) => {
    router.push({
      pathname: '/edit-expense',
      params: {
        id: expense.id,
        title: expense.title,
        amount: expense.amount.toString(),
        date: expense.date,
        time: expense.time,
        note: expense.note || '',
      },
    });
  };

  // Group expenses by month
  const groupExpensesByMonth = useCallback((expensesList: any[]) => {
    const grouped: { [key: string]: any[] } = {};

    expensesList.forEach((expense) => {
      const date = new Date(expense.date || new Date());
      const monthKey = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      });

      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(expense);
    });

    // Convert to array and sort by date descending
    return Object.entries(grouped)
      .map(([month, items]) => ({
        month,
        items: items.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        ),
      }))
      .sort(
        (a, b) =>
          new Date(b.items[0].date).getTime() -
          new Date(a.items[0].date).getTime()
      );
  }, []);

  const groupedExpenses = useMemo(() => groupExpensesByMonth(expenses), [expenses, groupExpensesByMonth]);


  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Expense Tracker</Text>

            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <Text style={styles.balanceAmount}>₹{balance}</Text>
            </View>

            <View style={styles.row}>
              <View style={[styles.box, { backgroundColor: '#d1fae5' }]}>
                <Text style={styles.boxLabel}>Income</Text>
                <Text style={styles.boxAmount}>₹{income}</Text>
              </View>

              <View style={[styles.box, { backgroundColor: '#fee2e2' }]}>
                <Text style={styles.boxLabel}>Expense</Text>
                <Text style={styles.boxAmount}>₹{totalExpense}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push('/add-expense')}
            >
              <Text style={styles.buttonText}>+ Add Expense</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Recent Transactions</Text>
          </>
        }
        data={groupedExpenses}
        keyExtractor={(item) => item.month}
        renderItem={({ item: monthGroup }) => (
          <>
            <Text style={styles.monthSeparator}>{monthGroup.month}</Text>
            {monthGroup.items.map((expense) => (
              <TouchableOpacity
                key={expense.id}
                style={styles.transaction}
                onPress={() => handleEditExpense(expense)}
                onLongPress={() => handleDeleteExpense(expense.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.transactionTitle}>{expense.title}</Text>
                  {expense.date && (
                    <Text style={styles.transactionDate}>
                      {new Date(expense.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                      {expense.time && ` • ${expense.time}`}
                    </Text>
                  )}
                </View>
                <View style={styles.transactionActions}>
                  <Text style={styles.transactionAmount}>- ₹{expense.amount}</Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteExpense(expense.id)}
                  >
                    <Text style={styles.deleteButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
        scrollEnabled={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  balanceCard: {
  backgroundColor: '#111827',
  padding: 20,
  borderRadius: 12,
  marginBottom: 20,

  elevation: 4,          // Android
  shadowColor: '#000',   // iOS
  shadowOpacity: 0.15,
  shadowRadius: 6,
},

  balanceLabel: {
    color: '#9ca3af',
    fontSize: 14,
  },
  balanceAmount: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  box: {
    width: '48%',
    padding: 15,
    borderRadius: 10,
  },
  boxLabel: {
    fontSize: 14,
    color: '#374151',
  },
  boxAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 25,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  transaction: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 2,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  transactionAmount: {
    color: '#ef4444',
    fontWeight: '600',
    fontSize: 16,
  },
  transactionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ef4444',
    fontSize: 18,
    fontWeight: 'bold',
  },
  monthSeparator: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 5,
  },
});


