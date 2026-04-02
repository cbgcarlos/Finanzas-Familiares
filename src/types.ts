
export interface Transaction {
  id: string;
  merchant?: string;
  amount: number;
  taxes?: number;
  date: string;
  category: string;
  paymentMethod: string;
  type: 'income' | 'expense';
}

export interface BudgetCategory {
  id: string;
  name: string;
  budgeted: number;
  spent: number;
  icon: string;
  description: string;
  currency: 'USD' | 'COP';
  type: 'expense' | 'income';
}

export interface BankAccount {
  id: string;
  name: string;
  bank: string;
  lastFour: string;
  balance: number;
  type: 'checking' | 'savings' | 'credit' | 'cash';
  currency: 'USD' | 'COP';
  color: string;
  imageUrl?: string;
}

export interface MonthlySummary {
  month: string;
  year: number;
  income: number;
  spent: number;
  surplus: number;
}
