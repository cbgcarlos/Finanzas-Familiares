import React, { useState, useMemo } from 'react';
import { CreditCard, Landmark, Edit2, PlusCircle, Filter, Download } from 'lucide-react';
import { cn } from '../lib/utils';
import { Transaction, BudgetCategory } from '../types';
import TransactionEditModal from './TransactionEditModal';

interface TransactionsListProps {
  transactions: Transaction[];
  onUpdate: (updatedTx: Transaction) => void;
  onAdd: () => void;
  budget: BudgetCategory[];
}

export default function TransactionsList({ transactions, onUpdate, onAdd, budget }: TransactionsListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedPayment, setSelectedPayment] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<'all' | 'expense' | 'income'>('all');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const categories = useMemo(() => {
    const cats = new Set(transactions.map(tx => tx.category));
    return ['All', ...Array.from(cats)];
  }, [transactions]);

  const paymentMethods = useMemo(() => {
    const methods = new Set(transactions.map(tx => tx.paymentMethod));
    return ['All', ...Array.from(methods)];
  }, [transactions]);

  const years = useMemo(() => {
    const yrs = new Set(transactions.map(tx => tx.date.split('-')[0]));
    return ['All', ...Array.from(yrs).sort((a, b) => b.localeCompare(a))];
  }, [transactions]);

  const months = useMemo(() => {
    const mths = new Set(transactions.map(tx => tx.date.split('-')[1]));
    return ['All', ...Array.from(mths).sort()];
  }, [transactions]);

  const getMonthName = (monthNumber: string) => {
    if (monthNumber === 'All') return 'All';
    const date = new Date(2000, parseInt(monthNumber) - 1, 1);
    return date.toLocaleString('default', { month: 'short' });
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const [year, month] = tx.date.split('-');
      const categoryMatch = selectedCategory === 'All' || tx.category === selectedCategory;
      const paymentMatch = selectedPayment === 'All' || tx.paymentMethod === selectedPayment;
      const yearMatch = selectedYear === 'All' || year === selectedYear;
      const monthMatch = selectedMonth === 'All' || month === selectedMonth;
      const typeMatch = selectedType === 'all' || tx.type === selectedType;
      return categoryMatch && paymentMatch && typeMatch && yearMatch && monthMatch;
    });
  }, [transactions, selectedCategory, selectedPayment, selectedType, selectedYear, selectedMonth]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
      // We need to determine the currency of the transaction.
      // Transactions don't have a direct currency field, but they are linked to accounts or categories.
      // Let's assume we can infer currency from the category's currency if available, 
      // or from the payment method if we had that mapping.
      // Since Transaction doesn't have currency, let's look at the budget category it belongs to.
      const cat = budget.find(b => b.name === tx.category);
      const currency = cat?.currency || 'USD'; // Default to USD if not found

      if (tx.type === 'expense') {
        if (currency === 'USD') acc.usdExpense += tx.amount;
        else acc.copExpense += tx.amount;
      } else {
        if (currency === 'USD') acc.usdIncome += tx.amount;
        else acc.copIncome += tx.amount;
      }
      return acc;
    }, { usdIncome: 0, copIncome: 0, usdExpense: 0, copExpense: 0 });
  }, [filteredTransactions, budget]);

  const handleExportCSV = () => {
    const headers = ['ID', 'Merchant', 'Amount', 'Year', 'Month', 'Day', 'Category', 'Payment Method', 'Type'];
    const csvRows = [
      headers.join(','),
      ...filteredTransactions.map((tx, index) => {
        const [year, month, day] = tx.date.split('-');
        // Ensure ID is numeric by removing any non-digit characters. 
        // If it becomes empty, fallback to a sequential number for the export.
        const numericId = tx.id.replace(/\D/g, '') || (index + 1).toString();
        
        return [
          numericId,
          `"${tx.merchant.replace(/"/g, '""')}"`,
          tx.amount,
          year,
          month,
          day,
          `"${tx.category}"`,
          `"${tx.paymentMethod}"`,
          tx.type
        ].join(',');
      })
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="px-4 py-4 space-y-8">
      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Expenses Card */}
          <div className="rounded-2xl p-5 bg-surface border border-surface-highest/20 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-500/10 blur-3xl rounded-full"></div>
            <p className="text-text-muted text-[9px] font-bold uppercase tracking-[0.2em] mb-3 font-display">Total Expenses</p>
            <div className="space-y-1 relative z-10">
              <h3 className="text-xl font-extrabold tracking-tight text-red-400 font-display">${totals.usdExpense.toLocaleString()} <span className="text-[10px] text-text-muted font-normal">USD</span></h3>
              <h3 className="text-xl font-extrabold tracking-tight text-red-400 font-display">COL${totals.copExpense.toLocaleString()} <span className="text-[10px] text-text-muted font-normal">COP</span></h3>
            </div>
          </div>

          {/* Income Card */}
          <div className="rounded-2xl p-5 bg-surface border border-surface-highest/20 relative overflow-hidden group hover:border-primary/40 transition-all">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 blur-3xl rounded-full"></div>
            <div className="flex justify-between items-start relative z-10 h-full">
              <div className="flex flex-col justify-between h-full">
                <div>
                  <p className="text-text-muted text-[9px] font-bold uppercase tracking-[0.2em] mb-3 font-display">Total Income</p>
                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold tracking-tight text-primary font-display">${totals.usdIncome.toLocaleString()} <span className="text-[10px] text-text-muted font-normal">USD</span></h3>
                    <h3 className="text-xl font-extrabold tracking-tight text-primary font-display">COL${totals.copIncome.toLocaleString()} <span className="text-[10px] text-text-muted font-normal">COP</span></h3>
                  </div>
                </div>
              </div>
              <button 
                onClick={onAdd}
                className="flex flex-col items-center gap-1 text-primary hover:scale-110 transition-transform"
              >
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                  <PlusCircle size={20} />
                </div>
                <span className="text-[8px] font-bold uppercase tracking-widest">Report</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Type Switcher */}
      <section className="bg-surface-high/50 p-1 rounded-2xl flex">
        {(['all', 'expense', 'income'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
              selectedType === type 
                ? "bg-surface text-primary shadow-sm" 
                : "text-text-muted hover:text-on-surface"
            )}
          >
            {type}
          </button>
        ))}
      </section>

      {/* Filters Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-primary" />
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Quick Filters</h4>
          </div>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Year Filter */}
          <div className="flex flex-col gap-2">
            <p className="text-[9px] font-bold text-text-muted/60 uppercase tracking-widest px-1">Year</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {years.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                    selectedYear === yr 
                      ? "bg-primary text-background-dark shadow-[0_0_10px_rgba(19,236,91,0.3)]" 
                      : "bg-surface-high text-text-muted/70 hover:text-on-surface"
                  )}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          {/* Month Filter */}
          <div className="flex flex-col gap-2">
            <p className="text-[9px] font-bold text-text-muted/60 uppercase tracking-widest px-1">Month</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {months.map((mth) => (
                <button
                  key={mth}
                  onClick={() => setSelectedMonth(mth)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                    selectedMonth === mth 
                      ? "bg-primary text-background-dark shadow-[0_0_10px_rgba(19,236,91,0.3)]" 
                      : "bg-surface-high text-text-muted/70 hover:text-on-surface"
                  )}
                >
                  {getMonthName(mth)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Category Filter */}
          <div className="flex flex-col gap-2">
            <p className="text-[9px] font-bold text-text-muted/60 uppercase tracking-widest px-1">Category</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                    selectedCategory === cat 
                      ? "bg-primary text-background-dark shadow-[0_0_10px_rgba(19,236,91,0.3)]" 
                      : "bg-surface-high text-text-muted/70 hover:text-on-surface"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Filter */}
          <div className="flex flex-col gap-2">
            <p className="text-[9px] font-bold text-text-muted/60 uppercase tracking-widest px-1">Payment Method</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {paymentMethods.map((method) => (
                <button
                  key={method}
                  onClick={() => setSelectedPayment(method)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                    selectedPayment === method 
                      ? "bg-primary text-background-dark shadow-[0_0_10px_rgba(19,236,91,0.3)]" 
                      : "bg-surface-high text-text-muted/70 hover:text-on-surface"
                  )}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Transaction History */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Transaction History</h4>
          <span className="text-[10px] font-bold text-text-muted/60 uppercase tracking-wider">
            {filteredTransactions.length} Transactions
          </span>
        </div>
        
        <div className="flex flex-col gap-3">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map((tx) => (
              <div key={tx.id} className="bg-surface rounded-xl p-4 border border-surface-highest/10 flex items-center justify-between hover:border-primary/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center justify-center min-w-[40px]">
                    <span className="text-[9px] font-bold text-text-muted/60 uppercase font-display">
                      {new Date(tx.date).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-lg font-extrabold leading-none font-display">{tx.date.split('-')[2]}</span>
                  </div>
                  <div className="flex flex-col">
                    <p className="font-bold text-sm font-display">{tx.merchant}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <CreditCard size={12} className="text-text-muted/60" />
                      <span className="text-[9px] text-text-muted/60 font-bold uppercase tracking-tight font-display">{tx.paymentMethod}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <p className={cn(
                      "font-extrabold text-sm font-display",
                      tx.type === 'income' ? "text-primary" : "text-red-400"
                    )}>
                      {tx.type === 'income' ? '+' : '-'}
                      {budget.find(b => b.name === tx.category)?.currency === 'COP' ? 'COL$' : '$'}
                      {tx.amount.toLocaleString()}
                    </p>
                    {tx.taxes !== undefined && tx.taxes > 0 && (
                      <span className="text-[8px] text-text-muted/40 font-bold uppercase tracking-widest">
                        Tax: {budget.find(b => b.name === tx.category)?.currency === 'COP' ? 'COL$' : '$'}{tx.taxes.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={() => setEditingTransaction(tx)}
                    className="size-8 rounded-full bg-surface-high flex items-center justify-center text-primary hover:bg-primary hover:text-background-dark transition-all"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center bg-surface rounded-xl border border-dashed border-surface-highest/20">
              <p className="text-text-muted text-xs font-bold uppercase tracking-widest">No transactions found</p>
              <button 
                onClick={() => { 
                  setSelectedCategory('All'); 
                  setSelectedPayment('All'); 
                  setSelectedYear('All'); 
                  setSelectedMonth('All'); 
                }}
                className="mt-2 text-primary text-[10px] font-bold uppercase tracking-widest"
              >
                Clear Filters
              </button>
            </div>
          )}

          <button 
            onClick={onAdd}
            className="mt-4 border-2 border-dashed border-surface-highest/20 rounded-xl p-4 flex items-center justify-center gap-2 text-text-muted/60 hover:text-primary hover:border-primary transition-all group"
          >
            <PlusCircle size={20} className="group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold uppercase tracking-widest font-display">Add Transaction</span>
          </button>
        </div>
      </section>

      {/* Edit Modal */}
      <TransactionEditModal 
        transaction={editingTransaction}
        isOpen={!!editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={onUpdate}
        budget={budget}
      />
    </div>
  );
}
