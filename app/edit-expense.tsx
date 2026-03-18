import CategoryPicker from '@/components/CategoryPicker';
import { ALL_DEFAULT_CATEGORIES, Category } from '@/constants/categories';
import { updateTransaction } from '@/services/database';
import { TransactionType } from '@/types/expense';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function EditExpense() {
  const params = useLocalSearchParams();
  const [transactionType, setTransactionType] = useState<TransactionType>(
    (params?.type as TransactionType) || 'expense'
  );
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const isIncome = transactionType === 'income';
  const selectedCategory = ALL_DEFAULT_CATEGORIES.find((c) => c.id === categoryId);

  useEffect(() => {
    if (params?.title) setTitle(params.title as string);
    if (params?.amount) setAmount(params.amount as string);
    if (params?.date) setDate(new Date(params.date as string));
    if (params?.note) setNote(params.note as string);
    if (params?.category) setCategoryId(params.category as string);
    if (params?.type) setTransactionType(params.type as TransactionType);
  }, [params?.id]);

  const handleDateChange = (_: any, selectedDate: any) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  const handleTimeChange = (_: any, selectedTime: any) => {
    setShowTimePicker(false);
    if (selectedTime) setTime(selectedTime);
  };

  const handleToggleType = (type: TransactionType) => {
    setTransactionType(type);
    setCategoryId('');
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', `Please enter a title.`);
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }

    try {
      await updateTransaction(
        Number(params.id),
        transactionType,
        title.trim(),
        Number(amount),
        date.toISOString().split('T')[0],
        time.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        note.trim(),
        categoryId,
      );
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to update');
      console.error('Failed to update:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isIncome ? 'Edit Income' : 'Edit Expense'}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Income / Expense Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              !isIncome && styles.toggleButtonActiveExpense,
            ]}
            onPress={() => handleToggleType('expense')}
            activeOpacity={0.8}
          >
            <Text style={[styles.toggleText, !isIncome && styles.toggleTextActive]}>
              💸 Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              isIncome && styles.toggleButtonActiveIncome,
            ]}
            onPress={() => handleToggleType('income')}
            activeOpacity={0.8}
          >
            <Text style={[styles.toggleText, isIncome && styles.toggleTextActive]}>
              💰 Income
            </Text>
          </TouchableOpacity>
        </View>

        {/* Amount Section */}
        <View style={[
          styles.amountSection,
          isIncome && { backgroundColor: '#064e3b' },
        ]}>
          <Text style={styles.sectionLabel}>AMOUNT</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currencySymbol}>₹</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0"
              placeholderTextColor="#d1d5db"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TITLE</Text>
          <TextInput
            style={styles.input}
            placeholder={isIncome ? 'Where did this come from?' : 'What did you spend on?'}
            placeholderTextColor="#9ca3af"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Category Picker */}
        <CategoryPicker
          selectedId={categoryId}
          onSelect={(cat: Category) => setCategoryId(cat.id)}
          type={transactionType}
        />

        {/* Date & Time Row */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>DATE & TIME</Text>
          <View style={styles.dateTimeRow}>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateTimeIcon}>📅</Text>
              <Text style={styles.dateTimeText}>
                {date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.dateTimeIcon}>🕐</Text>
              <Text style={styles.dateTimeText}>
                {time.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
          />
        )}
        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleTimeChange}
          />
        )}

        {/* Note */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>NOTE (OPTIONAL)</Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            placeholder="Add any extra details..."
            placeholderTextColor="#9ca3af"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            isIncome && styles.saveButtonIncome,
          ]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>
            {selectedCategory?.icon ? `${selectedCategory.icon} ` : ''}
            {isIncome ? 'Update Income' : 'Update Expense'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 16,
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  backText: {
    fontSize: 16,
    color: '#2563eb',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },

  // Toggle
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    alignItems: 'center',
  },
  toggleButtonActiveExpense: {
    backgroundColor: '#ef4444',
  },
  toggleButtonActiveIncome: {
    backgroundColor: '#059669',
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  toggleTextActive: {
    color: '#ffffff',
  },

  amountSection: {
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#9ca3af',
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
    paddingVertical: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6b7280',
    letterSpacing: 1,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    color: '#1f2937',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  noteInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateTimeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  dateTimeIcon: {
    fontSize: 18,
  },
  dateTimeText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#2563eb',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
    elevation: 4,
    shadowColor: '#2563eb',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  saveButtonIncome: {
    backgroundColor: '#059669',
    shadowColor: '#059669',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 16,
    alignItems: 'center',
  },
  cancelText: {
    color: '#6b7280',
    fontSize: 15,
  },
});
