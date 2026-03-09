import { ALL_DEFAULT_CATEGORIES, Category, getAllCategories } from '@/constants/categories';
import * as database from '@/services/database';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type BreakdownItem = { category: string; total: number };
type MonthlyTotal = { month: string; income: number; expense: number };

export default function ReportsScreen() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpense, setMonthlyExpense] = useState(0);
  const [expenseBreakdown, setExpenseBreakdown] = useState<BreakdownItem[]>([]);
  const [incomeBreakdown, setIncomeBreakdown] = useState<BreakdownItem[]>([]);
  const [trends, setTrends] = useState<MonthlyTotal[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>(ALL_DEFAULT_CATEGORIES);
  const [txCount, setTxCount] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [expBreak, incBreak, trendData, cats, monthTx] = await Promise.all([
        database.getCategoryBreakdown(currentMonth, 'expense'),
        database.getCategoryBreakdown(currentMonth, 'income'),
        database.getMonthlyTotals(6),
        getAllCategories(),
        database.getMonthlyTransactions(currentMonth),
      ]);

      setExpenseBreakdown(expBreak);
      setIncomeBreakdown(incBreak);
      setTrends(trendData);
      setAllCategories(cats);
      setTxCount(monthTx.length);
      setMonthlyExpense(expBreak.reduce((s, i) => s + i.total, 0));
      setMonthlyIncome(incBreak.reduce((s, i) => s + i.total, 0));
    } catch (error) {
      console.error('Failed to load report data:', error);
    }
  }, [currentMonth]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const navigateMonth = (direction: number) => {
    const [year, month] = currentMonth.split('-').map(Number);
    const d = new Date(year, month - 1 + direction, 1);
    setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const formatMonth = (m: string) => {
    const [year, month] = m.split('-').map(Number);
    return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const formatShortMonth = (m: string) => {
    const [year, month] = m.split('-').map(Number);
    return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short' });
  };

  const net = monthlyIncome - monthlyExpense;
  const getCat = (id: string) => allCategories.find((c) => c.id === id);
  const maxTrend = Math.max(...trends.map((t) => Math.max(t.income, t.expense)), 1);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Reports</Text>

        {/* ── Month Navigator ── */}
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.monthArrow}>
            <Text style={styles.monthArrowText}>◀</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{formatMonth(currentMonth)}</Text>
          <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.monthArrow}>
            <Text style={styles.monthArrowText}>▶</Text>
          </TouchableOpacity>
        </View>

        {/* ── Summary Cards ── */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: '#ecfdf5' }]}>
            <Text style={styles.summaryIcon}>💰</Text>
            <Text style={[styles.summaryValue, { color: '#059669' }]}>
              ₹{monthlyIncome.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.summaryLabel}>Income</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#fef2f2' }]}>
            <Text style={styles.summaryIcon}>💸</Text>
            <Text style={[styles.summaryValue, { color: '#ef4444' }]}>
              ₹{monthlyExpense.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.summaryLabel}>Expenses</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: net >= 0 ? '#eff6ff' : '#fef2f2' }]}>
            <Text style={styles.summaryIcon}>{net >= 0 ? '📈' : '📉'}</Text>
            <Text style={[styles.summaryValue, { color: net >= 0 ? '#2563eb' : '#ef4444' }]}>
              ₹{Math.abs(net).toLocaleString('en-IN')}
            </Text>
            <Text style={styles.summaryLabel}>{net >= 0 ? 'Saved' : 'Over'}</Text>
          </View>
        </View>

        <Text style={styles.txCountText}>{txCount} transactions this month</Text>

        {/* ── Expense Breakdown ── */}
        {expenseBreakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💸 Where Your Money Went</Text>
            <View style={styles.breakdownCard}>
              {expenseBreakdown.map((item) => {
                const cat = getCat(item.category);
                const percent = monthlyExpense > 0 ? (item.total / monthlyExpense) * 100 : 0;
                return (
                  <View key={item.category} style={styles.breakdownRow}>
                    <View style={styles.breakdownLeft}>
                      <Text style={styles.breakdownIcon}>{cat?.icon || '📦'}</Text>
                      <View style={{ flex: 1 }}>
                        <View style={styles.breakdownLabelRow}>
                          <Text style={styles.breakdownName}>{cat?.name || item.category}</Text>
                          <Text style={styles.breakdownAmount}>₹{item.total.toLocaleString('en-IN')}</Text>
                        </View>
                        <View style={styles.barBg}>
                          <View
                            style={[
                              styles.barFill,
                              {
                                width: `${Math.min(percent, 100)}%`,
                                backgroundColor: cat?.color || '#6b7280',
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                    <Text style={styles.breakdownPercent}>{Math.round(percent)}%</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ── Income Breakdown ── */}
        {incomeBreakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 Income Sources</Text>
            <View style={styles.breakdownCard}>
              {incomeBreakdown.map((item) => {
                const cat = getCat(item.category);
                const percent = monthlyIncome > 0 ? (item.total / monthlyIncome) * 100 : 0;
                return (
                  <View key={item.category} style={styles.breakdownRow}>
                    <View style={styles.breakdownLeft}>
                      <Text style={styles.breakdownIcon}>{cat?.icon || '📦'}</Text>
                      <View style={{ flex: 1 }}>
                        <View style={styles.breakdownLabelRow}>
                          <Text style={styles.breakdownName}>{cat?.name || item.category}</Text>
                          <Text style={[styles.breakdownAmount, { color: '#059669' }]}>
                            ₹{item.total.toLocaleString('en-IN')}
                          </Text>
                        </View>
                        <View style={styles.barBg}>
                          <View
                            style={[
                              styles.barFill,
                              {
                                width: `${Math.min(percent, 100)}%`,
                                backgroundColor: cat?.color || '#059669',
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </View>
                    <Text style={[styles.breakdownPercent, { color: '#059669' }]}>{Math.round(percent)}%</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ── Monthly Trends ── */}
        {trends.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 6-Month Trend</Text>
            <View style={styles.trendCard}>
              {/* Legend */}
              <View style={styles.trendLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#059669' }]} />
                  <Text style={styles.legendText}>Income</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
                  <Text style={styles.legendText}>Expense</Text>
                </View>
              </View>

              {/* Bars */}
              <View style={styles.trendBars}>
                {trends.map((t) => {
                  const incHeight = maxTrend > 0 ? (t.income / maxTrend) * 120 : 0;
                  const expHeight = maxTrend > 0 ? (t.expense / maxTrend) * 120 : 0;
                  const isCurrentMonth = t.month === currentMonth;
                  return (
                    <TouchableOpacity
                      key={t.month}
                      style={styles.trendBarGroup}
                      onPress={() => setCurrentMonth(t.month)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.trendBarPair}>
                        <View
                          style={[
                            styles.trendBar,
                            {
                              height: Math.max(incHeight, 4),
                              backgroundColor: '#059669',
                              opacity: isCurrentMonth ? 1 : 0.5,
                            },
                          ]}
                        />
                        <View
                          style={[
                            styles.trendBar,
                            {
                              height: Math.max(expHeight, 4),
                              backgroundColor: '#ef4444',
                              opacity: isCurrentMonth ? 1 : 0.5,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[
                        styles.trendLabel,
                        isCurrentMonth && styles.trendLabelActive,
                      ]}>
                        {formatShortMonth(t.month)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* ── Empty State ── */}
        {expenseBreakdown.length === 0 && incomeBreakdown.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No data for this month</Text>
            <Text style={styles.emptyText}>Add income or expenses to see your reports</Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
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
    color: '#1f2937',
    marginBottom: 16,
  },

  // Month Nav
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  monthArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthArrowText: {
    color: '#ffffff',
    fontSize: 14,
  },
  monthLabel: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  // Summary
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  summaryIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
  txCountText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 20,
  },

  // Sections
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 12,
  },

  // Breakdown
  breakdownCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  breakdownLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  breakdownIcon: {
    fontSize: 24,
    width: 36,
    textAlign: 'center',
  },
  breakdownLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  breakdownName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  breakdownAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ef4444',
  },
  breakdownPercent: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#6b7280',
    width: 42,
    textAlign: 'right',
    marginLeft: 8,
  },
  barBg: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },

  // Trends
  trendCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  trendLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  trendBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  trendBarGroup: {
    flex: 1,
    alignItems: 'center',
  },
  trendBarPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    marginBottom: 8,
  },
  trendBar: {
    width: 14,
    borderRadius: 4,
    minHeight: 4,
  },
  trendLabel: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500',
  },
  trendLabelActive: {
    color: '#2563eb',
    fontWeight: 'bold',
  },

  // Empty
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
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
