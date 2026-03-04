import * as database from '@/services/database';
import { TransactionType } from '@/types/expense';

export const CUSTOM_CATEGORIES_KEY = '@custom_categories';

export interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
    type?: TransactionType; // 'income' | 'expense'
}

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
    { id: 'food', name: 'Food', icon: '🍔', color: '#f97316', type: 'expense' },
    { id: 'transport', name: 'Transport', icon: '🚗', color: '#3b82f6', type: 'expense' },
    { id: 'rent', name: 'Rent', icon: '🏠', color: '#8b5cf6', type: 'expense' },
    { id: 'shopping', name: 'Shopping', icon: '🛒', color: '#ec4899', type: 'expense' },
    { id: 'bills', name: 'Bills', icon: '💡', color: '#eab308', type: 'expense' },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#ef4444', type: 'expense' },
    { id: 'health', name: 'Health', icon: '🏥', color: '#10b981', type: 'expense' },
    { id: 'education', name: 'Education', icon: '📚', color: '#6366f1', type: 'expense' },
    { id: 'travel', name: 'Travel', icon: '✈️', color: '#0ea5e9', type: 'expense' },
    { id: 'fitness', name: 'Fitness', icon: '💪', color: '#14b8a6', type: 'expense' },
    { id: 'coffee', name: 'Coffee', icon: '☕', color: '#a16207', type: 'expense' },
    { id: 'gifts', name: 'Gifts', icon: '🎁', color: '#e11d48', type: 'expense' },
    { id: 'subscriptions', name: 'Subscriptions', icon: '📱', color: '#7c3aed', type: 'expense' },
    { id: 'maintenance', name: 'Maintenance', icon: '🔧', color: '#64748b', type: 'expense' },
    { id: 'other_expense', name: 'Other', icon: '📦', color: '#6b7280', type: 'expense' },
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
    { id: 'salary', name: 'Salary', icon: '💼', color: '#059669', type: 'income' },
    { id: 'freelance', name: 'Freelance', icon: '💻', color: '#2563eb', type: 'income' },
    { id: 'investments', name: 'Investments', icon: '📈', color: '#10b981', type: 'income' },
    { id: 'rental_income', name: 'Rental Income', icon: '🏠', color: '#7c3aed', type: 'income' },
    { id: 'gifts_received', name: 'Gifts Received', icon: '🎁', color: '#ec4899', type: 'income' },
    { id: 'refunds', name: 'Refunds', icon: '💵', color: '#14b8a6', type: 'income' },
    { id: 'dividends', name: 'Dividends', icon: '📊', color: '#6366f1', type: 'income' },
    { id: 'other_income', name: 'Other', icon: '📦', color: '#6b7280', type: 'income' },
];

// Keep backward compat — DEFAULT_CATEGORIES = expense categories
export const DEFAULT_CATEGORIES: Category[] = DEFAULT_EXPENSE_CATEGORIES;

export const ALL_DEFAULT_CATEGORIES: Category[] = [
    ...DEFAULT_EXPENSE_CATEGORIES,
    ...DEFAULT_INCOME_CATEGORIES,
];

export const loadCustomCategories = async (): Promise<Category[]> => {
    return database.loadCustomCategories();
};

export const saveCustomCategory = async (category: Category): Promise<void> => {
    return database.saveCustomCategory(category);
};

export const getAllCategories = async (type?: TransactionType): Promise<Category[]> => {
    const custom = await loadCustomCategories();
    const all = [...ALL_DEFAULT_CATEGORIES, ...custom];

    if (type) {
        return all.filter((c) => c.type === type);
    }
    return all;
};

export const getCategoryById = (
    id: string,
    allCategories: Category[]
): Category | undefined => {
    return allCategories.find((c) => c.id === id);
};
