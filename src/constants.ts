import { Transaction, BudgetCategory, BankAccount, MonthlySummary } from './types';

export const MOCK_ACCOUNTS: BankAccount[] = [
  // USA Accounts (USD)
  { id: 'u1', name: 'Chase Checking CBG', bank: 'Chase', lastFour: '1234', balance: 0, type: 'checking', currency: 'USD', color: 'bg-blue-600' },
  { id: 'u2', name: 'Chase Checking MAG', bank: 'Chase', lastFour: '5678', balance: 0, type: 'checking', currency: 'USD', color: 'bg-blue-500' },
  { id: 'u3', name: 'BoFA Checking CBG', bank: 'Bank of America', lastFour: '9012', balance: 0, type: 'checking', currency: 'USD', color: 'bg-red-600' },
  { id: 'u4', name: 'Citi Checking MAG', bank: 'Citi', lastFour: '3456', balance: 0, type: 'checking', currency: 'USD', color: 'bg-blue-400' },
  { id: 'u5', name: 'Suncoast Checking', bank: 'Suncoast', lastFour: '7890', balance: 0, type: 'checking', currency: 'USD', color: 'bg-orange-500' },
  { id: 'u6', name: 'Paypal', bank: 'Digital', lastFour: '0000', balance: 0, type: 'checking', currency: 'USD', color: 'bg-indigo-500' },
  { id: 'u7', name: 'IBKR', bank: 'Interactive Brokers', lastFour: '1111', balance: 0, type: 'savings', currency: 'USD', color: 'bg-yellow-600' },
  { id: 'u8', name: 'Freedom CBG', bank: 'Chase', lastFour: '2222', balance: 0, type: 'credit', currency: 'USD', color: 'bg-blue-700' },
  { id: 'u9', name: 'Freedom MAG', bank: 'Chase', lastFour: '3333', balance: 0, type: 'credit', currency: 'USD', color: 'bg-blue-800' },
  { id: 'u10', name: 'Slate CBG', bank: 'Chase', lastFour: '4444', balance: 0, type: 'credit', currency: 'USD', color: 'bg-slate-500' },
  { id: 'u11', name: 'Cash USD', bank: 'Physical', lastFour: '0000', balance: 0, type: 'cash', currency: 'USD', color: 'bg-green-600' },

  // COP Accounts
  { id: 'c1', name: 'Bancolombia CBG', bank: 'Bancolombia', lastFour: '5555', balance: 0, type: 'checking', currency: 'COP', color: 'bg-yellow-400' },
  { id: 'c2', name: 'Bancolombia MAG', bank: 'Bancolombia', lastFour: '6666', balance: 0, type: 'checking', currency: 'COP', color: 'bg-yellow-500' },
  { id: 'c3', name: 'Bancolombia Garcia Acuna', bank: 'Bancolombia', lastFour: '7777', balance: 0, type: 'checking', currency: 'COP', color: 'bg-yellow-300' },
  { id: 'c4', name: 'Bancolombia Black CBG', bank: 'Bancolombia', lastFour: '8888', balance: 0, type: 'credit', currency: 'COP', color: 'bg-neutral-800' },
  { id: 'c5', name: 'Bancolombia Black MAG', bank: 'Bancolombia', lastFour: '9999', balance: 0, type: 'credit', currency: 'COP', color: 'bg-neutral-900' },
  { id: 'c6', name: 'Cash COP', bank: 'Physical', lastFour: '0000', balance: 0, type: 'cash', currency: 'COP', color: 'bg-emerald-600' }
];

export const MOCK_BUDGET: BudgetCategory[] = [
  { id: '101', name: 'Mercado', description: 'Groceries & Household', budgeted: 1100, spent: 0, icon: 'ShoppingCart', currency: 'USD', type: 'expense' },
  { id: '102', name: 'Mortgage', description: 'Home Loan', budgeted: 3784, spent: 0, icon: 'Home', currency: 'USD', type: 'expense' },
  { id: '103', name: 'Servicios publicos', description: 'Electricity, Water, etc.', budgeted: 480, spent: 0, icon: 'Zap', currency: 'USD', type: 'expense' },
  { id: '104', name: 'Gasolina', description: 'Fuel', budgeted: 150, spent: 0, icon: 'Fuel', currency: 'USD', type: 'expense' },
  { id: '105', name: 'Celulares', description: 'Mobile Plans', budgeted: 111, spent: 0, icon: 'Smartphone', currency: 'USD', type: 'expense' },
  { id: '106', name: 'Internet', description: 'Home WiFi', budgeted: 50, spent: 0, icon: 'Wifi', currency: 'USD', type: 'expense' },
  { id: '107', name: 'Seguro Salud', description: 'Health Insurance', budgeted: 335, spent: 0, icon: 'HeartPulse', currency: 'USD', type: 'expense' },
  { id: '108', name: 'Credito Carro', description: 'Auto Loan', budgeted: 525, spent: 0, icon: 'Car', currency: 'USD', type: 'expense' },
  { id: '109', name: 'Jardinero', description: 'Lawn Care', budgeted: 130, spent: 0, icon: 'Leaf', currency: 'USD', type: 'expense' },
  { id: '110', name: 'GYM', description: 'Fitness Membership', budgeted: 36, spent: 0, icon: 'Dumbbell', currency: 'USD', type: 'expense' },
  { id: '111', name: 'Lavada Carro', description: 'Car Wash', budgeted: 30, spent: 0, icon: 'Droplets', currency: 'USD', type: 'expense' },
  { id: '112', name: 'Sun Pass', description: 'Tolls', budgeted: 20, spent: 0, icon: 'Navigation', currency: 'USD', type: 'expense' },
  { id: '113', name: 'Corte Pelo Emi', description: 'Haircut', budgeted: 41, spent: 0, icon: 'Scissors', currency: 'USD', type: 'expense' },
  { id: '114', name: 'Entretenimiento', description: 'Movies, Dining, Fun', budgeted: 800, spent: 0, icon: 'Film', currency: 'USD', type: 'expense' },
  { id: '115', name: 'Extracurriculares', description: 'Classes & Activities', budgeted: 215, spent: 0, icon: 'GraduationCap', currency: 'USD', type: 'expense' },
  { id: '116', name: 'Gastos Colombia', description: 'Expenses in Colombia', budgeted: 1487000, spent: 0, icon: 'Globe', currency: 'COP', type: 'expense' },
  { id: '201', name: 'Alquiler Carros', description: 'Car Rental Income', budgeted: 2000, spent: 0, icon: 'Car', currency: 'USD', type: 'income' },
  { id: '202', name: 'Flip', description: 'Flip Investment', budgeted: 1500, spent: 0, icon: 'TrendingUp', currency: 'USD', type: 'income' },
  { id: '203', name: 'Bolsa', description: 'Stock Market', budgeted: 1000, spent: 0, icon: 'TrendingUp', currency: 'USD', type: 'income' },
  { id: '204', name: 'Salario MAG', description: 'MAG Salary', budgeted: 8000000, spent: 0, icon: 'Landmark', currency: 'COP', type: 'income' },
  { id: '205', name: 'Salario CBG', description: 'CBG Salary', budgeted: 7000000, spent: 0, icon: 'Landmark', currency: 'COP', type: 'income' },
  { id: '206', name: 'Bomba', description: 'Gas Station Income', budgeted: 3000000, spent: 0, icon: 'Fuel', currency: 'COP', type: 'income' }
];

export const MOCK_TRANSACTIONS: Transaction[] = [];

export const MOCK_HISTORY: MonthlySummary[] = [];
