# Expense Tracker — Publishable App Requirements

> Full checklist of features, technology, and requirements needed to turn this learning project into a production-ready, publishable expense tracker app.

---

## 📍 What We Currently Have

| Feature | Status |
|---|---|
| Add expense (title, amount, date, time, note) | ✅ |
| Edit expense | ✅ |
| Delete expense | ✅ |
| View expense list (grouped by month) | ✅ |
| Balance card (income - expenses) | ✅ |
| Profile page (name, email, avatar initials) | ✅ |
| Monthly income / budget / savings goal settings | ✅ |
| Budget progress bar | ✅ |
| Clear all expenses | ✅ |
| Local storage via AsyncStorage | ✅ |

**Current Tech Stack:** Expo 54, React Native, TypeScript, Expo Router, AsyncStorage, React Native Paper, React Native Reanimated

---

## 🔴 P0 — Must Have Before Publishing

### 1. Categories

- [ ] Predefined categories: Food, Transport, Rent, Shopping, Bills, Entertainment, Health, Education, etc.
- [ ] Each category gets an icon and color
- [ ] User picks a category when adding/editing an expense
- [ ] Category-wise totals on home screen
- [ ] Option for users to create custom categories

### 2. Real Database (Replace AsyncStorage)

- [ ] **Option A — Local-first:** SQLite via `expo-sqlite` (fast, works offline, good for single-device)
- [ ] **Option B — Cloud:** Firebase Firestore or Supabase (Postgres) for cross-device sync
- [ ] Migrate existing AsyncStorage data to new DB
- [ ] Proper data models/schemas for Expense, Income, Category, User

### 3. Authentication

- [ ] Sign up / Login flow (Firebase Auth, Supabase Auth, or Clerk)
- [ ] Google Sign-In
- [ ] Email + Password
- [ ] Forgot Password flow
- [ ] Session persistence (stay logged in)
- [ ] Logout functionality

### 4. Proper TypeScript & State Management

- [ ] Define interfaces: `Expense`, `Income`, `Category`, `User`, `Budget`
- [ ] Remove all `any` types
- [ ] Use Zustand or Redux Toolkit or React Context for global state
- [ ] Stop passing data through route params for state management

### 5. Code Architecture Refactor

- [ ] `/types` — TypeScript interfaces and types
- [ ] `/services` — Database/API service layer
- [ ] `/contexts` or `/store` — State management
- [ ] `/utils` — Helper functions (formatting, validation, date utils)
- [ ] `/components` — Reusable UI components
- [ ] `/constants` — Colors, categories, config

---

## 🟡 P1 — Important for a Quality App

### 6. Charts & Analytics

- [ ] Pie chart — Category-wise expense breakdown
- [ ] Bar chart — Monthly spending comparison
- [ ] Line chart — Spending trend over time
- [ ] Weekly / Monthly / Yearly summary views
- [ ] "You spent X% more on Food this month vs last month" insights
- [ ] Libraries: `react-native-chart-kit`, `victory-native`, or `react-native-gifted-charts`

### 7. Income Tracking (as Transactions)

- [ ] Log income as actual transactions (not just a static number)
- [ ] Income categories: Salary, Freelance, Gift, Investment, Other
- [ ] Show income vs expense comparison

### 8. Dark Mode & UI Polish

- [ ] Dark mode toggle (you have `use-color-scheme` hook — use it)
- [ ] Consistent theming across all screens
- [ ] Custom fonts (Google Fonts: Inter, Poppins, or Outfit)
- [ ] Empty state illustrations ("No expenses yet!")
- [ ] Loading skeletons instead of blank screens
- [ ] Proper currency formatting: `₹1,23,456` (Indian) or `$1,234` (US)
- [ ] Smooth page transitions using `react-native-reanimated`
- [ ] List item animations (fade in, slide in)

### 9. Better UX Patterns

- [ ] Swipe-to-delete and swipe-to-edit (instead of long press)
- [ ] Pull-to-refresh on expense list
- [ ] Undo delete (snackbar with "Undo" button)
- [ ] Inline form validation with error messages
- [ ] Haptic feedback on actions (you have `expo-haptics`)
- [ ] Search bar — search expenses by title/note
- [ ] Filter — by category, date range, amount range
- [ ] Sort — by date, amount, category

### 10. Export Data

- [ ] Export expenses to CSV
- [ ] Export monthly report to PDF
- [ ] Share report via email/WhatsApp

---

## 🟢 P2 — Good to Have

### 11. Notifications & Reminders

- [ ] Daily reminder: "Don't forget to log today's expenses!"
- [ ] Budget warning: "You've used 80% of your Food budget"
- [ ] Bill reminder: "Rent due in 3 days"
- [ ] Weekly summary notification
- [ ] Library: `expo-notifications`

### 12. Recurring Expenses

- [ ] Mark expenses as recurring (daily, weekly, monthly, yearly)
- [ ] Auto-add recurring expenses
- [ ] Manage/edit/cancel recurring items

### 13. Multiple Accounts / Wallets

- [ ] Cash, Bank Account, Credit Card, UPI wallet
- [ ] Track which account money came from
- [ ] Per-account balance view

### 14. Security

- [ ] App lock — Biometric (fingerprint/face ID) via `expo-local-authentication`
- [ ] PIN lock as fallback
- [ ] Use `expo-secure-store` for sensitive data (tokens, etc.)
- [ ] Auto-lock after inactivity timeout

### 15. Receipt Attachment

- [ ] Camera capture of bill/receipt
- [ ] Gallery pick
- [ ] Attach photo to expense entry
- [ ] View receipt from expense detail

### 16. Backup & Restore

- [ ] Export all data to JSON file
- [ ] Import data from JSON file
- [ ] Cloud backup (Google Drive / iCloud)

### 17. Onboarding

- [ ] First-time setup wizard:
  - Set currency
  - Set monthly income
  - Pick default categories
  - Optional sign up

---

## 🔵 P3 — Competitive Edge / Nice-to-Have

### 18. AI Features

- [ ] Auto-categorize expenses based on title (ML model or API)
- [ ] Spending predictions: "At this rate, you'll overspend by ₹5000"
- [ ] Smart suggestions: "You usually spend ₹200 on Coffee on Mondays"

### 19. Bill Scanning (OCR)

- [ ] Scan receipt with camera
- [ ] Extract amount, merchant, date automatically
- [ ] Libraries: Google ML Kit, Tesseract, or a paid API

### 20. Split Bills / Shared Expenses

- [ ] Add people to an expense
- [ ] Split equally or custom amounts
- [ ] Track who owes what
- [ ] Settlement tracking

### 21. Home Screen Widgets

- [ ] Today's spending widget
- [ ] Monthly balance widget
- [ ] Quick-add expense widget

### 22. Multi-Currency

- [ ] Support multiple currencies (INR, USD, EUR, etc.)
- [ ] Currency conversion with live rates
- [ ] Default currency in settings

### 23. Multi-Language (i18n)

- [ ] English + Hindi (minimum for India)
- [ ] Use `i18next` + `react-i18next`
- [ ] Date format localization (DD/MM/YYYY vs MM/DD/YYYY)

---

## 🧪 Testing & Quality

- [ ] **Unit Tests** — Jest for utility functions
- [ ] **Component Tests** — React Native Testing Library
- [ ] **E2E Tests** — Detox or Maestro
- [ ] **Crash Reporting** — Sentry or Firebase Crashlytics
- [ ] **Analytics** — Firebase Analytics or Mixpanel
- [ ] **Error Boundaries** — Graceful error handling screens
- [ ] **Performance** — FlatList optimization (`getItemLayout`, `windowSize`), memoization

---

## 📦 Publishing Checklist

### App Store / Play Store Requirements

- [ ] **App Icon** — Designed in all required sizes (1024×1024 master)
- [ ] **Splash Screen** — Branded loading screen
- [ ] **Screenshots** — At least 4-5 for store listing
- [ ] **App Description** — Compelling, keyword-rich
- [ ] **Privacy Policy** — Required. Host on a webpage. Must disclose what data you collect.
- [ ] **Terms of Service** — Required for financial apps.
- [ ] **Data Safety Declaration** — Play Store requires this.
- [ ] **Content Rating** — Complete the rating questionnaire.
- [ ] **App Store Optimization (ASO)** — Keywords, title, subtitle.

### Build & Deployment

- [ ] **EAS Build** — Configure production build profile in `eas.json`
- [ ] **Android Keystore** — Generate and secure signing key
- [ ] **iOS Certificates** — Apple Developer account, provisioning profiles
- [ ] **Versioning** — Semantic versioning (1.0.0, 1.1.0, etc.)
- [ ] **OTA Updates** — `expo-updates` for pushing fixes without store review
- [ ] **CI/CD** — GitHub Actions for automated builds & testing

---

## 📐 Recommended Final Folder Structure

```
ExpenseTracker/
├── app/                    # Expo Router screens
│   ├── (tabs)/
│   │   ├── index.tsx       # Home / Dashboard
│   │   ├── analytics.tsx   # Charts & Insights
│   │   ├── profile.tsx     # Settings & Profile
│   │   └── _layout.tsx
│   ├── (auth)/
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── _layout.tsx
│   ├── add-expense.tsx
│   ├── edit-expense.tsx
│   ├── expense-detail.tsx
│   ├── _layout.tsx
│   └── modal.tsx
├── components/
│   ├── ui/                 # Generic UI (Button, Card, Input, etc.)
│   ├── charts/             # Chart components
│   ├── expense/            # Expense-specific components
│   └── common/             # Shared components
├── contexts/ or store/     # State management
├── services/               # DB/API service layer
├── types/                  # TypeScript interfaces
├── utils/                  # Helpers (formatting, validation, dates)
├── constants/              # Colors, categories, config
├── hooks/                  # Custom hooks
├── assets/                 # Images, fonts, icons
├── app.json
├── eas.json
├── package.json
└── tsconfig.json
```

---

*Last updated: February 2026*
