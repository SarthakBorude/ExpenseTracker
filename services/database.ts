import { Category } from '@/constants/categories';
import { Expense, TransactionType } from '@/types/expense';
import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

// ── Initialize ──────────────────────────────────────────────
export async function initDatabase(): Promise<void> {
    db = await SQLite.openDatabaseAsync('expensetracker.db');

    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'expense'
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL
    );
  `);

    // Add 'type' column if upgrading from older schema
    try {
        await db.runAsync(
            `ALTER TABLE expenses ADD COLUMN type TEXT NOT NULL DEFAULT 'expense'`
        );
    } catch {
        // Column already exists — ignore
    }
}

function getDb(): SQLite.SQLiteDatabase {
    if (!db) throw new Error('Database not initialized. Call initDatabase() first.');
    return db;
}

// ── Transactions (Income + Expenses) ────────────────────────
export async function addTransaction(
    type: TransactionType,
    title: string,
    amount: number,
    date: string,
    time: string,
    note: string,
    category: string,
): Promise<number> {
    const result = await getDb().runAsync(
        'INSERT INTO expenses (type, title, amount, date, time, note, category) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [type, title, amount, date, time, note, category],
    );
    return result.lastInsertRowId;
}

// Backward-compatible alias
export async function addExpense(
    title: string,
    amount: number,
    date: string,
    time: string,
    note: string,
    category: string,
): Promise<number> {
    return addTransaction('expense', title, amount, date, time, note, category);
}

export async function updateTransaction(
    id: number,
    type: TransactionType,
    title: string,
    amount: number,
    date: string,
    time: string,
    note: string,
    category: string,
): Promise<void> {
    await getDb().runAsync(
        'UPDATE expenses SET type = ?, title = ?, amount = ?, date = ?, time = ?, note = ?, category = ? WHERE id = ?',
        [type, title, amount, date, time, note, category, id],
    );
}

// Backward-compatible alias
export async function updateExpense(
    id: number,
    title: string,
    amount: number,
    date: string,
    time: string,
    note: string,
    category: string,
): Promise<void> {
    return updateTransaction(id, 'expense', title, amount, date, time, note, category);
}

export async function deleteExpense(id: number): Promise<void> {
    await getDb().runAsync('DELETE FROM expenses WHERE id = ?', [id]);
}

export async function getAllTransactions(): Promise<Expense[]> {
    return await getDb().getAllAsync<Expense>(
        'SELECT * FROM expenses ORDER BY date DESC, id DESC',
    );
}

export async function getTransactionsByType(type: TransactionType): Promise<Expense[]> {
    return await getDb().getAllAsync<Expense>(
        'SELECT * FROM expenses WHERE type = ? ORDER BY date DESC, id DESC',
        [type],
    );
}

// Keep old name working
export async function getAllExpenses(): Promise<Expense[]> {
    return getTransactionsByType('expense');
}

export async function getExpenseStats(): Promise<{ total: number; count: number }> {
    const row = await getDb().getFirstAsync<{ total: number; count: number }>(
        "SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE type = 'expense'",
    );
    return row ?? { total: 0, count: 0 };
}

export async function getIncomeStats(): Promise<{ total: number; count: number }> {
    const row = await getDb().getFirstAsync<{ total: number; count: number }>(
        "SELECT COALESCE(SUM(amount), 0) as total, COUNT(*) as count FROM expenses WHERE type = 'income'",
    );
    return row ?? { total: 0, count: 0 };
}

export async function getMonthlyTransactions(month: string, type?: TransactionType): Promise<Expense[]> {
    // month format: '2026-03'
    const query = type
        ? "SELECT * FROM expenses WHERE date LIKE ? AND type = ? ORDER BY date DESC, id DESC"
        : "SELECT * FROM expenses WHERE date LIKE ? ORDER BY date DESC, id DESC";
    const params = type ? [`${month}%`, type] : [`${month}%`];
    return await getDb().getAllAsync<Expense>(query, params);
}

export async function getCategoryBreakdown(
    month: string,
    type: TransactionType = 'expense',
): Promise<{ category: string; total: number }[]> {
    return await getDb().getAllAsync<{ category: string; total: number }>(
        "SELECT category, SUM(amount) as total FROM expenses WHERE date LIKE ? AND type = ? GROUP BY category ORDER BY total DESC",
        [`${month}%`, type],
    );
}

export async function getMonthlyTotals(
    months: number = 6,
): Promise<{ month: string; income: number; expense: number }[]> {
    // Get totals for the last N months
    const results: { month: string; income: number; expense: number }[] = [];
    const now = new Date();

    for (let i = 0; i < months; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

        const incRow = await getDb().getFirstAsync<{ total: number }>(
            "SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date LIKE ? AND type = 'income'",
            [`${monthStr}%`],
        );
        const expRow = await getDb().getFirstAsync<{ total: number }>(
            "SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date LIKE ? AND type = 'expense'",
            [`${monthStr}%`],
        );

        results.push({
            month: monthStr,
            income: incRow?.total ?? 0,
            expense: expRow?.total ?? 0,
        });
    }

    return results.reverse(); // oldest first
}

export async function clearAllExpenses(): Promise<void> {
    await getDb().runAsync('DELETE FROM expenses');
}

// ── Settings ────────────────────────────────────────────────
export async function getSetting(key: string): Promise<string | null> {
    const row = await getDb().getFirstAsync<{ value: string }>(
        'SELECT value FROM settings WHERE key = ?',
        [key],
    );
    return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
    await getDb().runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        [key, value],
    );
}

// ── Custom Categories ───────────────────────────────────────
export async function loadCustomCategories(): Promise<Category[]> {
    return await getDb().getAllAsync<Category>(
        'SELECT * FROM custom_categories',
    );
}

export async function saveCustomCategory(category: Category): Promise<void> {
    await getDb().runAsync(
        'INSERT OR REPLACE INTO custom_categories (id, name, icon, color) VALUES (?, ?, ?, ?)',
        [category.id, category.name, category.icon, category.color],
    );
}
