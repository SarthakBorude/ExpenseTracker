import AiInsightsCard from '@/components/AiInsightsCard';
import SearchFilterBar, { Filters } from '@/components/SearchFilterBar';
import { ALL_DEFAULT_CATEGORIES, Category, getAllCategories } from '@/constants/categories';
import * as database from '@/services/database';
import { getSetting } from '@/services/database';
import { Expense } from '@/types/expense';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [allCategories, setAllCategories] = useState<Category[]>(ALL_DEFAULT_CATEGORIES);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<Filters>({
    dateFrom: null,
    dateTo: null,
    amountMin: '',
    amountMax: '',
  });

  // Compute income/expense/balance from actual transactions + base monthly income
  const transactionIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = monthlyIncome + transactionIncome;
  const totalExpense = transactions
    .filter((t) => t.type === 'expense' || !t.type)
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Load all transactions from SQLite
  const loadData = useCallback(async () => {
    try {
      const all = await database.getAllTransactions();
      setTransactions(all);

      // Load base monthly income from settings
      const savedIncome = await getSetting('monthly_income');
      if (savedIncome && !isNaN(Number(savedIncome))) {
        setMonthlyIncome(Number(savedIncome));
      }
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setIsLoading(false);
    }

    getAllCategories().then(setAllCategories);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // Delete transaction
  const handleDelete = (id: number) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await database.deleteExpense(id);
              setTransactions(prev => prev.filter(e => e.id !== id));
            } catch (error) {
              console.error('Failed to delete:', error);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  // Edit transaction
  const handleEdit = (t: Expense) => {
    router.push({
      pathname: '/edit-expense',
      params: {
        id: t.id.toString(),
        type: t.type || 'expense',
        title: t.title,
        amount: t.amount.toString(),
        date: t.date,
        time: t.time,
        note: t.note || '',
        category: t.category || '',
      },
    });
  };

  // Group by month
  const groupByMonth = useCallback((list: Expense[]) => {
    const grouped: { [key: string]: Expense[] } = {};

    list.forEach((t) => {
      const date = new Date(t.date || new Date());
      const monthKey = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      });
      if (!grouped[monthKey]) grouped[monthKey] = [];
      grouped[monthKey].push(t);
    });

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

  // Apply search and filters
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = t.title?.toLowerCase().includes(query);
        const noteMatch = t.note?.toLowerCase().includes(query);
        const cat = allCategories.find((c) => c.id === t.category);
        const catMatch = cat?.name.toLowerCase().includes(query);
        if (!titleMatch && !noteMatch && !catMatch) return false;
      }

      if (filters.dateFrom) {
        const d = new Date(t.date);
        const from = new Date(filters.dateFrom);
        from.setHours(0, 0, 0, 0);
        if (d < from) return false;
      }
      if (filters.dateTo) {
        const d = new Date(t.date);
        const to = new Date(filters.dateTo);
        to.setHours(23, 59, 59, 999);
        if (d > to) return false;
      }
      if (filters.amountMin) {
        const min = Number(filters.amountMin);
        if (!isNaN(min) && t.amount < min) return false;
      }
      if (filters.amountMax) {
        const max = Number(filters.amountMax);
        if (!isNaN(max) && t.amount > max) return false;
      }
      return true;
    });
  }, [transactions, searchQuery, filters, allCategories]);

  const grouped = useMemo(() => groupByMonth(filtered), [filtered, groupByMonth]);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Expense Tracker</Text>

            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <Text style={styles.balanceAmount}>₹{balance.toLocaleString('en-IN')}</Text>
            </View>

            <View style={styles.row}>
              <View style={[styles.box, { backgroundColor: '#d1fae5' }]}>
                <Text style={styles.boxLabel}>Income</Text>
                <Text style={[styles.boxAmount, { color: '#059669' }]}>
                  ₹{totalIncome.toLocaleString('en-IN')}
                </Text>
              </View>

              <View style={[styles.box, { backgroundColor: '#fee2e2' }]}>
                <Text style={styles.boxLabel}>Expense</Text>
                <Text style={[styles.boxAmount, { color: '#ef4444' }]}>
                  ₹{totalExpense.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={() => router.push('/add-expense')}
            >
              <Text style={styles.buttonText}>+ Add Transaction</Text>
            </TouchableOpacity>

            <AiInsightsCard />

            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filters={filters}
              onFiltersChange={setFilters}
            />

            <Text style={styles.sectionTitle}>
              {searchQuery || filters.dateFrom || filters.dateTo || filters.amountMin || filters.amountMax
                ? `Results (${filtered.length})`
                : 'Recent Transactions'}
            </Text>
          </>
        }
        data={grouped}
        keyExtractor={(item) => item.month}
        renderItem={({ item: monthGroup }) => (
          <>
            <Text style={styles.monthSeparator}>{monthGroup.month}</Text>
            {monthGroup.items.map((t) => {
              const isIncome = t.type === 'income';
              const cat = allCategories.find((c) => c.id === t.category);
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[
                    styles.transaction,
                    isIncome && styles.transactionIncome,
                  ]}
                  onPress={() => handleEdit(t)}
                  onLongPress={() => handleDelete(t.id)}
                >
                  <View style={styles.transactionLeft}>
                    {cat ? (
                      <View style={[styles.categoryDot, { backgroundColor: cat.color + '20' }]}>
                        <Text style={styles.categoryDotIcon}>{cat.icon}</Text>
                      </View>
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.transactionTitle}>{t.title}</Text>
                      <Text style={styles.transactionDate}>
                        {[
                          cat?.name,
                          t.date ? new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '',
                          t.time,
                        ].filter(Boolean).join(' • ')}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.transactionActions}>
                    <Text style={[
                      styles.transactionAmount,
                      { color: isIncome ? '#059669' : '#ef4444' },
                    ]}>
                      {isIncome ? '+' : '-'} ₹{t.amount.toLocaleString('en-IN')}
                    </Text>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDelete(t.id)}
                    >
                      <Text style={styles.deleteButtonText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}
        scrollEnabled={true}
        ListEmptyComponent={
          (searchQuery || filters.dateFrom || filters.dateTo || filters.amountMin || filters.amountMax) ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No results found</Text>
              <Text style={styles.emptyText}>Try adjusting your search or filters</Text>
            </View>
          ) : null
        }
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
    elevation: 4,
    shadowColor: '#000',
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
  transactionIncome: {
    borderLeftWidth: 3,
    borderLeftColor: '#059669',
  },
  transactionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryDot: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryDotIcon: {
    fontSize: 20,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
  },
});
