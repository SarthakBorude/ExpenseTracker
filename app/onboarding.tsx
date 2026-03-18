import * as database from '@/services/database';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

// ── User-type options ────────────────────────────────────────
const USER_TYPES = [
  { id: 'student', label: 'Student', icon: '🎓', desc: 'School or college student' },
  { id: 'working', label: 'Working Professional', icon: '💼', desc: 'Full-time or part-time job' },
  { id: 'freelancer', label: 'Freelancer', icon: '💻', desc: 'Self-employed / gig worker' },
  { id: 'business', label: 'Business Owner', icon: '🏢', desc: 'Running your own business' },
  { id: 'homemaker', label: 'Homemaker', icon: '🏠', desc: 'Managing the household' },
  { id: 'retired', label: 'Retired', icon: '🌴', desc: 'Enjoying retirement' },
  { id: 'unemployed', label: 'Unemployed', icon: '🔍', desc: 'Between opportunities' },
  { id: 'other', label: 'Other', icon: '✨', desc: 'Something else entirely' },
];

const TOTAL_STEPS = 4;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);

  // Step 1: Profile
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Step 2: User type
  const [userType, setUserType] = useState('');

  // Step 3: Financials
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [budget, setBudget] = useState('');
  const [savingsGoal, setSavingsGoal] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  // ── Animate step transitions ───────────────────────────────
  const animateTransition = (next: number) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -30, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setStep(next);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    });
  };

  const goNext = () => animateTransition(Math.min(step + 1, TOTAL_STEPS - 1));
  const goBack = () => animateTransition(Math.max(step - 1, 0));

  // ── Save & finish ──────────────────────────────────────────
  const handleFinish = async () => {
    try {
      if (name.trim()) await database.setSetting('user_name', name.trim());
      if (email.trim()) await database.setSetting('user_email', email.trim());
      if (userType) await database.setSetting('user_type', userType);
      if (monthlyIncome.trim()) await database.setSetting('monthly_income', monthlyIncome.trim());
      if (budget.trim()) await database.setSetting('monthly_budget', budget.trim());
      if (savingsGoal.trim()) await database.setSetting('savings_goal', savingsGoal.trim());
      await database.setSetting('member_since', new Date().toISOString());
      await database.setSetting('onboarding_complete', 'true');
    } catch (err) {
      console.error('Failed to save onboarding data:', err);
    }

    router.replace('/(tabs)' as any);
  };

  // ── Step indicator ─────────────────────────────────────────
  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === step && styles.dotActive,
            i < step && styles.dotDone,
          ]}
        />
      ))}
    </View>
  );

  // ── Step 0: Welcome & Profile ──────────────────────────────
  const renderProfileStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.emoji}>👋</Text>
      <Text style={styles.stepTitle}>Welcome!</Text>
      <Text style={styles.stepSubtitle}>
        Let's set up your expense tracker.{'\n'}Tell us a bit about yourself.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>YOUR NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. john doe"
          placeholderTextColor="#6b7280"
          value={name}
          onChangeText={setName}
          autoFocus
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>EMAIL ADDRESS</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. johndoe@email.com"
          placeholderTextColor="#6b7280"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>
    </View>
  );

  // ── Step 1: User Type ──────────────────────────────────────
  const renderUserTypeStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.emoji}>🧑‍💼</Text>
      <Text style={styles.stepTitle}>What describes you best?</Text>
      <Text style={styles.stepSubtitle}>
        This helps us personalise your experience.
      </Text>

      <ScrollView
        style={styles.typeScrollView}
        contentContainerStyle={styles.typeGrid}
        showsVerticalScrollIndicator={false}
      >
        {USER_TYPES.map((t) => {
          const selected = userType === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              style={[styles.typeCard, selected && styles.typeCardSelected]}
              onPress={() => setUserType(t.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.typeIcon}>{t.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.typeLabel, selected && styles.typeLabelSelected]}>
                  {t.label}
                </Text>
                <Text style={[styles.typeDesc, selected && styles.typeDescSelected]}>
                  {t.desc}
                </Text>
              </View>
              {selected && (
                <View style={styles.checkCircle}>
                  <Text style={styles.checkMark}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  // ── Step 2: Financial Setup ────────────────────────────────
  const renderFinancialStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.emoji}>💰</Text>
      <Text style={styles.stepTitle}>Financial Setup</Text>
      <Text style={styles.stepSubtitle}>
        Tell us about your income and goals.{'\n'}You can always change these later.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>MONTHLY INCOME</Text>
        <View style={styles.currencyRow}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={[styles.input, styles.currencyInput]}
            placeholder="e.g. 30000"
            placeholderTextColor="#6b7280"
            value={monthlyIncome}
            onChangeText={setMonthlyIncome}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>MONTHLY BUDGET</Text>
        <View style={styles.currencyRow}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={[styles.input, styles.currencyInput]}
            placeholder="e.g. 15000"
            placeholderTextColor="#6b7280"
            value={budget}
            onChangeText={setBudget}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>SAVINGS GOAL (MONTHLY)</Text>
        <View style={styles.currencyRow}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={[styles.input, styles.currencyInput]}
            placeholder="e.g. 5000"
            placeholderTextColor="#6b7280"
            value={savingsGoal}
            onChangeText={setSavingsGoal}
            keyboardType="numeric"
          />
        </View>
      </View>
    </View>
  );

  // ── Step 3: All Done ───────────────────────────────────────
  const renderDoneStep = () => {
    const selectedType = USER_TYPES.find((t) => t.id === userType);
    return (
      <View style={[styles.stepContent, { alignItems: 'center' }]}>
        <Text style={[styles.emoji, { fontSize: 64 }]}>🎉</Text>
        <Text style={styles.stepTitle}>You're all set!</Text>
        <Text style={styles.stepSubtitle}>
          Here's a quick summary of your setup:
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Name</Text>
            <Text style={styles.summaryValue}>{name.trim() || 'Not set'}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Email</Text>
            <Text style={styles.summaryValue}>{email.trim() || 'Not set'}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Profile</Text>
            <Text style={styles.summaryValue}>
              {selectedType ? `${selectedType.icon} ${selectedType.label}` : 'Not set'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Monthly Income</Text>
            <Text style={styles.summaryValue}>
              {monthlyIncome.trim() ? `₹${Number(monthlyIncome).toLocaleString('en-IN')}` : 'Not set'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Budget</Text>
            <Text style={styles.summaryValue}>
              {budget.trim() ? `₹${Number(budget).toLocaleString('en-IN')}` : 'Not set'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Savings Goal</Text>
            <Text style={styles.summaryValue}>
              {savingsGoal.trim() ? `₹${Number(savingsGoal).toLocaleString('en-IN')}` : 'Not set'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // ── Step renderer ──────────────────────────────────────────
  const steps = [renderProfileStep, renderUserTypeStep, renderFinancialStep, renderDoneStep];

  const isLastStep = step === TOTAL_STEPS - 1;
  const isFirstStep = step === 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Expense Tracker</Text>
        <Text style={styles.headerStep}>Step {step + 1} of {TOTAL_STEPS}</Text>
        {renderDots()}
      </View>

      {/* ── Body ── */}
      <Animated.View
        style={[
          styles.body,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {steps[step]()}
      </Animated.View>

      {/* ── Footer ── */}
      <View style={styles.footer}>
        {!isFirstStep && (
          <TouchableOpacity style={styles.backButton} onPress={goBack}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        )}

        {isFirstStep && <View style={{ flex: 1 }} />}

        {!isLastStep ? (
          <TouchableOpacity style={styles.nextButton} onPress={goNext}>
            <Text style={styles.nextButtonText}>
              {step === 1 && !userType ? 'Skip →' : 'Continue →'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.finishButton} onPress={handleFinish}>
            <Text style={styles.finishButtonText}>🚀 Get Started</Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

// ═════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  // ── Header ──
  header: {
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 24,
    backgroundColor: '#111827',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#60a5fa',
    letterSpacing: 0.5,
  },
  headerStep: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
    marginBottom: 14,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  dotActive: {
    backgroundColor: '#2563eb',
    borderColor: '#3b82f6',
    width: 28,
    borderRadius: 5,
  },
  dotDone: {
    backgroundColor: '#059669',
    borderColor: '#10b981',
  },

  // ── Body ──
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
  },

  // ── Step content ──
  stepContent: {
    flex: 1,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 15,
    color: '#94a3b8',
    lineHeight: 22,
    marginBottom: 28,
  },

  // ── Inputs ──
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    color: '#f1f5f9',
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 20,
    color: '#94a3b8',
    marginRight: 10,
    fontWeight: '600',
  },
  currencyInput: {
    flex: 1,
  },

  // ── User type grid ──
  typeScrollView: {
    flex: 1,
    marginBottom: 8,
  },
  typeGrid: {
    gap: 10,
    paddingBottom: 16,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
  },
  typeCardSelected: {
    borderColor: '#2563eb',
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
  },
  typeIcon: {
    fontSize: 28,
  },
  typeLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  typeLabelSelected: {
    color: '#93c5fd',
  },
  typeDesc: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  typeDescSelected: {
    color: '#7dd3fc',
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // ── Summary Card ──
  summaryCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
    width: '100%',
    borderWidth: 1,
    borderColor: '#334155',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  summaryValue: {
    fontSize: 14,
    color: '#e2e8f0',
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
    marginLeft: 16,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#334155',
  },

  // ── Footer ──
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 36,
    gap: 12,
  },
  backButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  backButtonText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#2563eb',
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  finishButton: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#059669',
    alignItems: 'center',
  },
  finishButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
