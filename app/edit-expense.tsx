import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';

const EXPENSES_KEY = '@expenses_tracker';

export default function EditExpense() {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [note, setNote] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const params = useLocalSearchParams();

  useEffect(() => {
    if (params?.title) setTitle(params.title as string);
    if (params?.amount) setAmount(params.amount as string);
    if (params?.date) setDate(new Date(params.date as string));
    if (params?.note) setNote(params.note as string);
  }, [params]);

  const handleDateChange = (event: any, selectedDate: any) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  const handleTimeChange = (event: any, selectedTime: any) => {
    setShowTimePicker(false);
    if (selectedTime) setTime(selectedTime);
  };

  const handleSaveExpense = async () => {
    if (!title || !amount) return;

    try {
      // Get existing expenses
      const storedExpenses = await AsyncStorage.getItem(EXPENSES_KEY);
      let expenses = storedExpenses ? JSON.parse(storedExpenses) : [];

      // Find and update the expense
      const expenseIndex = expenses.findIndex((e: any) => e.id === params.id);
      if (expenseIndex !== -1) {
        expenses[expenseIndex] = {
          id: params.id as string,
          title,
          amount: Number(amount),
          date: date.toISOString().split('T')[0],
          time: time.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }),
          note,
        };
      }

      // Save back to AsyncStorage
      await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));

      // Navigate back
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to update expense');
      console.error('Failed to update expense:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Edit Expense</Text>

      <TextInput
        placeholder="Title (e.g. Food)"
        style={styles.input}
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        placeholder="Amount"
        keyboardType="numeric"
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
      />

      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={styles.dateButtonText}>📅 {date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="spinner"
          onChange={handleDateChange}
        />
      )}

      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setShowTimePicker(true)}
      >
        <Text style={styles.dateButtonText}>🕐 {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</Text>
      </TouchableOpacity>

      {showTimePicker && (
        <DateTimePicker
          value={time}
          mode="time"
          display="spinner"
          onChange={handleTimeChange}
        />
      )}

      <TextInput
        placeholder="Add a note (optional)"
        style={[styles.input, styles.noteInput]}
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={3}
      />

      <TouchableOpacity style={styles.button} onPress={handleSaveExpense}>
        <Text style={styles.buttonText}>Update Expense</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.cancel}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9fafb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    marginTop: 20,
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  noteInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  dateButton: {
    backgroundColor: '#e0e7ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    justifyContent: 'center',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#4f46e5',
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancel: {
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 30,
    color: '#6b7280',
  },
});
