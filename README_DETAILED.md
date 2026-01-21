# Expense Tracker

A modern, feature-rich expense tracking application built with React Native and Expo. Track your spending, set budgets, and achieve your savings goals.

## Features

✅ **Income Management**
- Set and update monthly income dynamically
- Income stored persistently using AsyncStorage

✅ **Expense Tracking**
- Add, edit, and delete expenses easily
- Track date, time, and notes for each transaction
- Real-time balance calculation

✅ **Budget Planning**
- Set monthly budget limits
- Visual progress bar showing spending percentage
- Color-coded alerts (green/yellow/red based on spending)
- Track remaining budget and overspending

✅ **Savings Goals**
- Define monthly savings targets
- Automatic calculation of available money after savings
- Monitor progress towards financial goals

✅ **Transaction Organization**
- Group expenses by month automatically
- Sort transactions by date (newest first)
- Quick view of transaction details

✅ **Data Persistence**
- All data saved locally using AsyncStorage
- Survives app restarts
- No external database required

## Tech Stack

- **Framework:** React Native with Expo
- **Navigation:** Expo Router v6.0.21
- **State Management:** React Hooks (useState, useCallback, useEffect, useFocusEffect, useMemo)
- **Data Storage:** AsyncStorage (@react-native-async-storage/async-storage)
- **Date/Time Picker:** @react-native-community/datetimepicker v8.4.4
- **Build Tool:** EAS (Expo Application Services)
- **Language:** TypeScript

## Installation

### Prerequisites
- Node.js and npm installed
- Expo CLI: `npm install -g expo-cli`
- Git installed

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/ExpenseTracker.git
cd ExpenseTracker

# Install dependencies
npm install

# Start the development server
npm start

# Open on Android (Expo Go)
npm run android

# Open on iOS (Expo Go)
npm run ios

# Open in browser
npm run web
```

## Building APK

### Build for Android (APK for direct installation):

```bash
# Login to Expo
eas login

# Configure EAS (first time only)
eas build:configure

# Build preview APK
eas build --platform android --profile preview

# Follow the URL provided to download your APK
```

### Build for Production:

```bash
eas build --platform android --profile production
```

## Project Structure

```
ExpenseTracker/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab navigation layout
│   │   ├── index.tsx            # Home screen (transactions list)
│   │   ├── explore.tsx          # Explore tab
│   │   └── profile.tsx          # Profile & settings (NEW)
│   ├── _layout.tsx              # Root layout
│   ├── add-expense.tsx          # Add expense screen
│   ├── edit-expense.tsx         # Edit expense screen
│   └── modal.tsx                # Modal layout
├── components/                  # Reusable components
├── constants/                   # Theme and constants
├── hooks/                       # Custom React hooks
├── assets/                      # Images and other assets
├── app.json                     # Expo app configuration
├── eas.json                     # EAS build configuration
├── package.json
└── tsconfig.json
```

## Storage Keys

Data is stored in AsyncStorage with the following keys:

- `@expenses_tracker` - Array of all expenses
- `@monthly_income` - User's monthly income (default: 20000)
- `@monthly_budget` - Monthly budget limit (default: 0)
- `@savings_goal` - Monthly savings target (default: 0)

## Expense Object Structure

```typescript
{
  id: string;                 // Timestamp-based unique ID
  title: string;             // Expense name/description
  amount: number;            // Amount in ₹
  date: string;              // Format: YYYY-MM-DD
  time: string;              // Format: HH:MM AM/PM
  note: string;              // Optional notes
}
```

## Features Breakdown

### Home Screen
- Display total balance, income, and expenses
- Show transactions grouped by month
- Tap to edit, long-press to delete
- Quick add expense button

### Profile Settings
- **Income:** Set monthly income
- **Budget:** Set spending limit with progress tracking
- **Savings Goal:** Define savings target
- **Data Management:** View total expenses and clear all button
- **Quick Tips:** Financial guidance

### Add/Edit Expense
- Form with title, amount, date, time, note fields
- Date/time pickers for easy input
- Form validation
- Automatic save and navigation

## Future Enhancements

- [ ] Multiple income sources
- [ ] Expense categories/tags
- [ ] Export data (CSV/PDF)
- [ ] Dark mode toggle
- [ ] Search and filter transactions
- [ ] Recurring expenses
- [ ] Notifications and reminders
- [ ] Multi-month analytics and charts
- [ ] Budget alerts
- [ ] Cloud backup

## Known Issues

- None currently reported

## Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Author

Created as a personal finance management tool.

## Support

For issues, questions, or suggestions, please open an issue on GitHub or contact the developer.

---

**Made with ❤️ using React Native & Expo**
