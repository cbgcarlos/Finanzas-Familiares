/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import HistoryView from './components/HistoryView';
import BudgetView from './components/BudgetView';
import TransactionsList from './components/TransactionsList';
import AddTransaction from './components/AddTransaction';
import AccountsView from './components/AccountsView';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_TRANSACTIONS, MOCK_ACCOUNTS, MOCK_BUDGET } from './constants';
import { Transaction, BankAccount, BudgetCategory } from './types';

type Tab = 'summary' | 'monthExpenses' | 'transactions' | 'history' | 'accountsBalances' | 'add';

export default function App() {
  const [activeTab, setActiveTab] = React.useState<Tab>('summary');
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [accounts, setAccounts] = useState<BankAccount[]>(MOCK_ACCOUNTS);
  const [budget, setBudget] = useState<BudgetCategory[]>(MOCK_BUDGET);

  const budgetWithSpent = React.useMemo(() => {
    return budget.map(cat => {
      const spent = transactions
        .filter(tx => tx.category === cat.name)
        .reduce((sum, tx) => sum + tx.amount, 0);
      return { ...cat, spent };
    });
  }, [budget, transactions]);

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(tx => tx.id === updatedTx.id ? updatedTx : tx));
  };

  const handleAddAccount = (account: BankAccount) => {
    setAccounts(prev => [...prev, account]);
  };

  const handleRemoveAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleUpdateAccount = (updatedAccount: BankAccount) => {
    setAccounts(prev => prev.map(a => a.id === updatedAccount.id ? updatedAccount : a));
  };

  const handleUpdateBudget = (updatedBudget: BudgetCategory[]) => {
    setBudget(updatedBudget);
  };

  const handleTransfer = (fromId: string, toId: string, amount: number) => {
    const fromAcc = accounts.find(a => a.id === fromId);
    const toAcc = accounts.find(a => a.id === toId);

    if (!fromAcc || !toAcc) return;

    setAccounts(prev => prev.map(acc => {
      if (acc.id === fromId) {
        return { ...acc, balance: acc.balance - amount };
      }
      if (acc.id === toId) {
        return { ...acc, balance: acc.balance + amount };
      }
      return acc;
    }));

    // Add a transaction record for the payment/transfer
    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      merchant: `Transfer: ${fromAcc.name} -> ${toAcc.name}`,
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      category: toAcc.type === 'credit' ? 'Pago Tarjeta' : 'Transferencia',
      paymentMethod: fromAcc.name,
      type: 'expense'
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const getHeaderInfo = () => {
    switch (activeTab) {
      case 'summary':
        return { title: 'October 2023', subtitle: 'Monthly Budget' };
      case 'monthExpenses':
        return { title: 'Monthly Budget', subtitle: 'Expense and Income' };
      case 'transactions':
        return { title: 'Transactions', subtitle: 'October 2023' };
      case 'history':
        return { title: 'Records', subtitle: 'Historical Data' };
      case 'accountsBalances':
        return { title: 'Accounts & Cards', subtitle: 'Financial Status' };
      case 'add':
        return { title: 'Add Expense and Income', subtitle: 'Receipt Analysis', showBack: true };
      default:
        return { title: 'Emerald Kinetic', subtitle: 'Financial Ledger' };
    }
  };

  const { title, subtitle, showBack } = getHeaderInfo();

  return (
    <Layout 
      activeTab={activeTab === 'add' ? 'transactions' : activeTab} 
      setActiveTab={(tab) => setActiveTab(tab as Tab)}
      title={title}
      subtitle={subtitle}
      showBack={showBack}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="min-h-full"
        >
          {activeTab === 'summary' && (
            <Dashboard 
              onSeeAccounts={() => setActiveTab('accountsBalances')} 
              onAddIncome={() => setActiveTab('add')}
              budget={budgetWithSpent}
              accounts={accounts}
            />
          )}
          {activeTab === 'monthExpenses' && (
            <BudgetView 
              budget={budgetWithSpent} 
              onUpdateBudget={handleUpdateBudget} 
            />
          )}
          {activeTab === 'transactions' && (
            <TransactionsList 
              transactions={transactions} 
              onUpdate={handleUpdateTransaction}
              onAdd={() => setActiveTab('add')} 
              budget={budgetWithSpent}
            />
          )}
          {activeTab === 'history' && <HistoryView />}
          {activeTab === 'accountsBalances' && (
            <AccountsView 
              accounts={accounts} 
              onAddAccount={handleAddAccount} 
              onRemoveAccount={handleRemoveAccount} 
              onUpdateAccount={handleUpdateAccount}
              onTransfer={handleTransfer}
            />
          )}
          {activeTab === 'add' && (
            <AddTransaction 
              onCancel={() => setActiveTab('transactions')} 
              onAdd={(tx) => setTransactions(prev => [tx, ...prev])}
              accounts={accounts}
              budget={budgetWithSpent}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Global FAB logic */}
      {(activeTab === 'summary' || activeTab === 'transactions' || activeTab === 'monthExpenses') && (
        <button 
          onClick={() => setActiveTab('add')}
          className="fixed bottom-24 right-6 z-40 size-14 bg-primary text-background-dark rounded-full shadow-lg shadow-primary/20 flex items-center justify-center active:scale-95 transition-transform"
        >
          <PlusIcon />
        </button>
      )}
    </Layout>
  );
}

function PlusIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  );
}
