import * as database from '@/services/database';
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

export default function ProfileScreen() {
  // User profile state
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('user@example.com');
  const [editName, setEditName] = useState('User');
  const [editEmail, setEditEmail] = useState('user@example.com');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [memberSince, setMemberSince] = useState('');

  // Financial state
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
  const [expenseCount, setExpenseCount] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [incomeCount, setIncomeCount] = useState(0);

  useEffect(() => {
    loadAllSettings();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAllSettings();
    }, [])
  );

  const loadAllSettings = async () => {
    try {
      // Load user profile
      const savedName = await database.getSetting('user_name');
      if (savedName) {
        setUserName(savedName);
        setEditName(savedName);
      }

      const savedEmail = await database.getSetting('user_email');
      if (savedEmail) {
        setUserEmail(savedEmail);
        setEditEmail(savedEmail);
      }

      let savedMemberSince = await database.getSetting('member_since');
      if (!savedMemberSince) {
        savedMemberSince = new Date().toISOString();
        await database.setSetting('member_since', savedMemberSince);
      }
      setMemberSince(
        new Date(savedMemberSince).toLocaleDateString('en-IN', {
          month: 'long',
          year: 'numeric',
        })
      );

      // Load financial settings
      const savedIncome = await database.getSetting('monthly_income');
      if (savedIncome) {
        setIncome(savedIncome);
        setEditIncome(savedIncome);
      }

      const savedBudget = await database.getSetting('monthly_budget');
      if (savedBudget) {
        setBudget(savedBudget);
        setEditBudget(savedBudget);
      }

      const savedGoal = await database.getSetting('savings_goal');
      if (savedGoal) {
        setSavingsGoal(savedGoal);
        setEditSavingsGoal(savedGoal);
      }

      const expStats = await database.getExpenseStats();
      setTotalExpenses(expStats.total);
      setExpenseCount(expStats.count);

      const incStats = await database.getIncomeStats();
      setTotalIncome(incStats.total);
      setIncomeCount(incStats.count);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  // Profile save
  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    try {
      await database.setSetting('user_name', editName.trim());
      await database.setSetting('user_email', editEmail.trim());
      setUserName(editName.trim());
      setUserEmail(editEmail.trim());
      setIsEditingProfile(false);
      Alert.alert('Success', 'Profile updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  // Financial saves
  const handleSaveIncome = async () => {
    if (!editIncome || isNaN(Number(editIncome))) {
      Alert.alert('Error', 'Please enter a valid income amount');
      return;
    }
    try {
      await database.setSetting('monthly_income', editIncome);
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
      await database.setSetting('monthly_budget', editBudget);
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
      await database.setSetting('savings_goal', editSavingsGoal);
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
              await database.clearAllExpenses();
              setTotalExpenses(0);
              setExpenseCount(0);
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
    if (type === 'profile') {
      setEditName(userName);
      setEditEmail(userEmail);
      setIsEditingProfile(false);
    } else if (type === 'income') {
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

  // Derived values
  const budgetSpent = Number(budget) > 0 ? Math.round((totalExpenses / Number(budget)) * 100) : 0;
  const budgetRemaining = Number(budget) - totalExpenses;
  const currentSavings = totalIncome - totalExpenses;

  // Avatar initials
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ─── PROFILE HEADER ─── */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(userName)}</Text>
          </View>
          <View style={styles.onlineDot} />
        </View>

        {!isEditingProfile ? (
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userName}</Text>
            <Text style={styles.profileEmail}>{userEmail}</Text>
            <View style={styles.memberRow}>
              <Text style={styles.memberLabel}>📅 Member since {memberSince}</Text>
            </View>
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={() => setIsEditingProfile(true)}
            >
              <Text style={styles.editProfileBtnText}>✏️ Edit Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.profileEditForm}>
            <Text style={styles.editFormLabel}>Full Name</Text>
            <TextInput
              style={styles.profileInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor="#9ca3af"
            />
            <Text style={styles.editFormLabel}>Email Address</Text>
            <TextInput
              style={styles.profileInput}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Enter your email"
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={styles.profileBtnGroup}>
              <TouchableOpacity style={styles.profileSaveBtn} onPress={handleSaveProfile}>
                <Text style={styles.profileSaveBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.profileCancelBtn} onPress={() => handleCancel('profile')}>
                <Text style={styles.profileCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* ─── ACCOUNT SUMMARY ─── */}
      <View style={styles.summarySection}>
        <Text style={styles.sectionTitle}>Account Summary</Text>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: '#ecfdf5' }]}>
            <Text style={styles.summaryIcon}>💰</Text>
            <Text style={styles.summaryValue}>₹{Math.round(totalIncome).toLocaleString('en-IN')}</Text>
            <Text style={styles.summaryLabel}>Income</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#fef2f2' }]}>
            <Text style={styles.summaryIcon}>🛒</Text>
            <Text style={[styles.summaryValue, { color: '#ef4444' }]}>₹{Math.round(totalExpenses).toLocaleString('en-IN')}</Text>
            <Text style={styles.summaryLabel}>Spent</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#eff6ff' }]}>
            <Text style={styles.summaryIcon}>📊</Text>
            <Text style={[styles.summaryValue, { color: currentSavings >= 0 ? '#059669' : '#ef4444' }]}>
              ₹{Math.abs(Math.round(currentSavings)).toLocaleString('en-IN')}
            </Text>
            <Text style={styles.summaryLabel}>Savings</Text>
          </View>
        </View>
      </View>

      {/* ─── FINANCIAL SETTINGS ─── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Financial Settings</Text>

        {/* Income Row */}
        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => setIsEditing(!isEditing)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#ecfdf5' }]}>
              <Text style={styles.menuIconText}>💵</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>Monthly Income</Text>
              <Text style={styles.menuValue}>₹{Number(income).toLocaleString('en-IN')}</Text>
            </View>
            <Text style={styles.chevron}>{isEditing ? '▼' : '▶'}</Text>
          </TouchableOpacity>

          {isEditing && (
            <View style={styles.expandedEdit}>
              <TextInput
                placeholder="Enter monthly income"
                keyboardType="numeric"
                style={styles.input}
                value={editIncome}
                onChangeText={setEditIncome}
              />
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSaveIncome}>
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => handleCancel('income')}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.menuDivider} />

          {/* Budget Row */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => setIsEditingBudget(!isEditingBudget)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#fef3c7' }]}>
              <Text style={styles.menuIconText}>📋</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>Monthly Budget</Text>
              <Text style={styles.menuValue}>
                {Number(budget) > 0
                  ? `₹${Number(budget).toLocaleString('en-IN')}`
                  : 'Not set'}
              </Text>
            </View>
            <Text style={styles.chevron}>{isEditingBudget ? '▼' : '▶'}</Text>
          </TouchableOpacity>

          {isEditingBudget && (
            <View style={styles.expandedEdit}>
              <TextInput
                placeholder="Enter monthly budget (0 to disable)"
                keyboardType="numeric"
                style={styles.input}
                value={editBudget}
                onChangeText={setEditBudget}
              />
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSaveBudget}>
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => handleCancel('budget')}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Budget progress bar if budget is set */}
          {Number(budget) > 0 && !isEditingBudget && (
            <View style={styles.budgetProgress}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(budgetSpent, 100)}%`,
                      backgroundColor: budgetSpent > 80 ? '#ef4444' : budgetSpent > 50 ? '#f59e0b' : '#10b981',
                    },
                  ]}
                />
              </View>
              <View style={styles.progressLabels}>
                <Text style={styles.progressText}>
                  {budgetSpent}% used
                </Text>
                <Text style={[styles.progressText, { color: budgetRemaining < 0 ? '#ef4444' : '#10b981' }]}>
                  ₹{Math.max(budgetRemaining, 0).toLocaleString('en-IN')} left
                </Text>
              </View>
            </View>
          )}

          <View style={styles.menuDivider} />

          {/* Savings Goal Row */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => setIsEditingSavingsGoal(!isEditingSavingsGoal)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#ede9fe' }]}>
              <Text style={styles.menuIconText}>🎯</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>Savings Goal</Text>
              <Text style={styles.menuValue}>₹{Number(savingsGoal).toLocaleString('en-IN')}</Text>
            </View>
            <Text style={styles.chevron}>{isEditingSavingsGoal ? '▼' : '▶'}</Text>
          </TouchableOpacity>

          {isEditingSavingsGoal && (
            <View style={styles.expandedEdit}>
              <TextInput
                placeholder="Enter savings goal"
                keyboardType="numeric"
                style={styles.input}
                value={editSavingsGoal}
                onChangeText={setEditSavingsGoal}
              />
              <View style={styles.buttonGroup}>
                <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSaveSavingsGoal}>
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => handleCancel('goal')}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* ─── DATA & PRIVACY ─── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Privacy</Text>
        <View style={styles.menuCard}>
          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: '#fef2f2' }]}>
              <Text style={styles.menuIconText}>📦</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>Total Expenses Logged</Text>
              <Text style={styles.menuValue}>{expenseCount} transactions</Text>
            </View>
          </View>

          <View style={styles.menuDivider} />

          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: '#fef2f2' }]}>
              <Text style={styles.menuIconText}>💸</Text>
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>Total Amount Spent</Text>
              <Text style={[styles.menuValue, { color: '#ef4444' }]}>₹{Math.round(totalExpenses).toLocaleString('en-IN')}</Text>
            </View>
          </View>

          <View style={styles.menuDivider} />

          <TouchableOpacity style={styles.deleteRow} onPress={handleClearAllExpenses}>
            <View style={[styles.menuIcon, { backgroundColor: '#fee2e2' }]}>
              <Text style={styles.menuIconText}>🗑️</Text>
            </View>
            <Text style={styles.deleteText}>Clear All Expenses</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── QUICK TIPS ─── */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>💡 Quick Tips</Text>
        <Text style={styles.tipsText}>
          • Set a budget to track your spending limits{'\n'}
          • Set a savings goal to ensure you save each month{'\n'}
          • Monitor your balance to stay financially healthy
        </Text>
      </View>

      {/* ─── APP FOOTER ─── */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Expense Tracker v1.0.0</Text>
        <Text style={styles.footerSubtext}>Made with ❤️</Text>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },

  // ── Profile Header ──
  profileHeader: {
    backgroundColor: '#111827',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#3b82f6',
  },
  avatarText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#22c55e',
    borderWidth: 3,
    borderColor: '#111827',
  },
  profileInfo: {
    alignItems: 'center',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 10,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  memberLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  editProfileBtn: {
    backgroundColor: 'rgba(37, 99, 235, 0.2)',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2563eb',
  },
  editProfileBtnText: {
    color: '#60a5fa',
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Profile Edit Form ──
  profileEditForm: {
    width: '100%',
    marginTop: 8,
  },
  editFormLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 6,
    marginLeft: 4,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  profileInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 14,
  },
  profileBtnGroup: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  profileSaveBtn: {
    flex: 1,
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  profileSaveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileCancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  profileCancelBtnText: {
    color: '#9ca3af',
    fontSize: 16,
    fontWeight: '600',
  },

  // ── Account Summary ──
  summarySection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  summaryIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },

  // ── Sections ──
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 12,
    letterSpacing: 0.3,
  },

  // ── Menu Card ──
  menuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuIconText: {
    fontSize: 18,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  menuValue: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
    marginTop: 2,
  },
  chevron: {
    fontSize: 12,
    color: '#9ca3af',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginLeft: 70,
  },

  // ── Expanded Edit ──
  expandedEdit: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#fafbfc',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 13,
    fontSize: 16,
    marginBottom: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#059669',
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 15,
    fontWeight: 'bold',
  },

  // ── Budget Progress ──
  budgetProgress: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  progressBar: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 8,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  progressText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },

  // ── Delete Row ──
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  deleteText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Tips Card ──
  tipsCard: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: '#eff6ff',
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
    borderRadius: 12,
    padding: 16,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 13,
    color: '#1e40af',
    lineHeight: 20,
  },

  // ── Footer ──
  footer: {
    alignItems: 'center',
    marginTop: 24,
    paddingBottom: 10,
  },
  footerText: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#d1d5db',
    marginTop: 4,
  },
});
