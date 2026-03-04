export type TransactionType = 'income' | 'expense';

export interface Transaction {
    id: number;
    type: TransactionType;
    title: string;
    amount: number;
    date: string;
    time: string;
    note: string;
    category: string;
}

// Backward compatibility alias
export type Expense = Transaction;
