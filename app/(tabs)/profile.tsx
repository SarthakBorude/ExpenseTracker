import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const INCOME_KEY = '@monthly_income';
const BUDGET_KEY = '@monthly_budget';
const SAVINGS_GOAL_KEY = '@savings_goal';
const EXPENSES_KEY = '@expenses_tracker';

export default function ProfileScreen() {
  const [income, setIncome] = useState('20000');
  const [editIncome, setEditIncome] = useState('20000');
  const [isEditing, setIsEditing] = useState(false);
  
  const [budget, setBudget] = useState('0');
  const [editBudget, setEditBudget] = useState('0');
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  
  const [savingsGoal, setSavingsGoal] = useState('0');
  const [editSavingsGoal, setEditSavingsGoal] = useState('0');
  const [isEditingSavingsGoal, setIsEditingSavingsGoal] = useState(false);
  
  const [totalExpenses, setTotalExpenses] = useState(0);

  // Load all settings on mount
  useEffect(() => {
    loadAllSettings();
  }, []);

  // Reload when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadAllSettings();
    }, [])
  );

  const loadAllSettings = async () => {
    try {
      const savedIncome = await AsyncStorage.getItem(INCOME_KEY);
      if (savedIncome) {
        setIncome(savedIncome);
        setEditIncome(savedIncome);
      }
      
      const savedBudget = await AsyncStorage.getItem(BUDGET_KEY);
      if (savedBudget) {
        setBudget(savedBudget);
        setEditBudget(savedBudget);
      }
      
      const savedGoal = await AsyncStorage.getItem(SAVINGS_GOAL_KEY);
      if (savedGoal) {
        setSavingsGoal(savedGoal);
        setEditSavingsGoal(savedGoal);
      }
      
      // Calculate total expenses
      const storedExpenses = await AsyncStorage.getItem(EXPENSES_KEY);
      if (storedExpenses) {
        const expenses = JSON.parse(storedExpenses);
        const total = expenses.reduce((sum: number, e: any) => sum + e.amount, 0);
        setTotalExpenses(total);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleSaveIncome = async () => {
    if (!editIncome || isNaN(Number(editIncome))) {
      Alert.alert('Error', 'Please enter a valid income amount');
      return;
    }

    try {
      await AsyncStorage.setItem(INCOME_KEY, editIncome);
      setIncome(editIncome);
      setIsEditing(false);
      Alert.alert('Success', 'Monthly income updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save income');
    }
  };

  const handleSaveBudget = async () => {
    if (!editBudget || isNaN(Number(editBudget))) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }

    try {
      await AsyncStorage.setItem(BUDGET_KEY, editBudget);
      setBudget(editBudget);
      setIsEditingBudget(false);
      Alert.alert('Success', 'Monthly budget updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save budget');
    }
  };

  const handleSaveSavingsGoal = async () => {
    if (!editSavingsGoal || isNaN(Number(editSavingsGoal))) {
      Alert.alert('Error', 'Please enter a valid savings goal');
      return;
    }

    try {
      await AsyncStorage.setItem(SAVINGS_GOAL_KEY, editSavingsGoal);
      setSavingsGoal(editSavingsGoal);
      setIsEditingSavingsGoal(false);
      Alert.alert('Success', 'Savings goal updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save goal');
    }
  };

  const handleClearAllExpenses = () => {
    Alert.alert(
      'Clear All Expenses',
      'This will permanently delete ALL expenses. This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify([]));
              setTotalExpenses(0);
              Alert.alert('Done', 'All expenses have been cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear expenses');
            }
          },
        },
      ]
    );
  };

  const handleCancel = (type: string) => {
    if (type === 'income') {
      setEditIncome(income);
      setIsEditing(false);
    } else if (type === 'budget') {
      setEditBudget(budget);
      setIsEditingBudget(false);
    } else if (type === 'goal') {
      setEditSavingsGoal(savingsGoal);
      setIsEditingSavingsGoal(false);
    }
  };

  const budgetSpent = Number(budget) > 0 ? Math.round((totalExpenses / Number(budget)) * 100) : 0;
  const budgetRemaining = Number(budget) - totalExpenses;
  const savingsAmount = Number(income) - totalExpenses - Number(savingsGoal);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile Settings</Text>
      </View>

      {/* INCOME CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Monthly Income</Text>

        {!isEditing ? (
          <>
            <View style={styles.incomeDisplay}>
              <Text style={styles.incomeLabel}>Current Income</Text>
              <Text style={styles.incomeAmount}>₹{Number(income).toLocaleString('en-IN')}</Text>
            </View>

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setIsEditing(true)}
            >
              <Text style={styles.editButtonText}>✏️ Edit Income</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              placeholder="Enter monthly income"
              keyboardType="numeric"
              style={styles.input}
              value={editIncome}
              onChangeText={setEditIncome}
            />

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSaveIncome}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => handleCancel('income')}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* BUDGET CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Monthly Budget Limit</Text>

        {!isEditingBudget ? (
          <>
            {Number(budget) > 0 ? (
              <>
                <View style={styles.incomeDisplay}>
                  <Text style={styles.incomeLabel}>Budget</Text>
                  <Text style={styles.incomeAmount}>₹{Number(budget).toLocaleString('en-IN')}</Text>
                </View>

                <View style={[styles.progressBar, { backgroundColor: '#f3f4f6', borderRadius: 8, height: 20, marginBottom: 10 }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.min(budgetSpent, 100)}%`,
                        backgroundColor: budgetSpent > 80 ? '#ef4444' : budgetSpent > 50 ? '#f59e0b' : '#10b981',
                        borderRadius: 8,
                        height: 20,
                      },
                    ]}
                  />
                </View>

                <View style={styles.budgetStats}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Spent:</Text>
                    <Text style={styles.statValue}>₹{Math.round(totalExpenses).toLocaleString('en-IN')} ({budgetSpent}%)</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Remaining:</Text>
                    <Text style={[styles.statValue, { color: budgetRemaining < 0 ? '#ef4444' : '#10b981' }]}>
                      ₹{Math.max(budgetRemaining, 0).toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.incomeDisplay}>
                <Text style={styles.incomeLabel}>No budget set</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setIsEditingBudget(true)}
            >
              <Text style={styles.editButtonText}>✏️ Edit Budget</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              placeholder="Enter monthly budget (0 to disable)"
              keyboardType="numeric"
              style={styles.input}
              value={editBudget}
              onChangeText={setEditBudget}
            />

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSaveBudget}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => handleCancel('budget')}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* SAVINGS GOAL CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Monthly Savings Goal</Text>

        {!isEditingSavingsGoal ? (
          <>
            <View style={styles.incomeDisplay}>
              <Text style={styles.incomeLabel}>Target Savings</Text>
              <Text style={styles.incomeAmount}>₹{Number(savingsGoal).toLocaleString('en-IN')}</Text>
            </View>

            {Number(savingsGoal) > 0 && (
              <View style={styles.savingsInfo}>
                <Text style={styles.savingsLabel}>After savings, you'll have:</Text>
                <Text style={[styles.savingsAmount, { color: savingsAmount >= 0 ? '#10b981' : '#ef4444' }]}>
                  ₹{Math.max(savingsAmount, 0).toLocaleString('en-IN')}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setIsEditingSavingsGoal(true)}
            >
              <Text style={styles.editButtonText}>✏️ Edit Goal</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              placeholder="Enter savings goal"
              keyboardType="numeric"
              style={styles.input}
              value={editSavingsGoal}
              onChangeText={setEditSavingsGoal}
            />

            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSaveSavingsGoal}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => handleCancel('goal')}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* DATA MANAGEMENT */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data Management</Text>

        <View style={styles.dataSection}>
          <Text style={styles.dataLabel}>Total Expenses This Month</Text>
          <Text style={styles.dataAmount}>₹{Math.round(totalExpenses).toLocaleString('en-IN')}</Text>
        </View>

        <TouchableOpacity
          style={[styles.button, styles.deleteAllButton]}
          onPress={handleClearAllExpenses}
        >
          <Text style={styles.deleteButtonText}>🗑️ Clear All Expenses</Text>
        </TouchableOpacity>
      </View>

      {/* INFO CARD */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>💡 Quick Tips</Text>
        <Text style={styles.infoText}>
          • Set a budget to track your spending limits{'\n'}
          • Set a savings goal to ensure you save each month{'\n'}
          • Monitor your balance to stay financially healthy
        </Text>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 15,
  },
  incomeDisplay: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  incomeLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 5,
  },
  incomeAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#059669',
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  editButton: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#059669',
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
  },
  deleteAllButton: {
    backgroundColor: '#fee2e2',
    marginTop: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButtonText: {
    color: '#dc2626',
    fontSize: 16,
    fontWeight: 'bold',
  },
  budgetStats: {
    marginBottom: 15,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ef4444',
  },
  progressBar: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    height: 20,
    marginBottom: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  savingsInfo: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  savingsLabel: {
    fontSize: 13,
    color: '#15803d',
    marginBottom: 5,
  },
  savingsAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
  },
  dataSection: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  dataLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 5,
  },
  dataAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  infoCard: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
    borderRadius: 10,
    padding: 15,
    marginTop: 20,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1e40af',
    lineHeight: 20,
  },
  statsCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 15,
    marginBottom: 30,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#15803d',
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#4b5563',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
});
