/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabase';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import HistoryView from './components/HistoryView';
import BudgetView from './components/BudgetView';
import TransactionsList from './components/TransactionsList';
import AddTransaction from './components/AddTransaction';
import AccountsView from './components/AccountsView';
import Auth from './components/Auth';
import SettingsView from './components/SettingsView';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, BankAccount, BudgetCategory } from './types';
import { useFamilyGroup } from './hooks/useFamilyGroup';
import { useTransactions } from './hooks/useTransactions';
import { useBudgets } from './hooks/useBudgets';
import { useAccounts } from './hooks/useAccounts';
import { useSettings } from './hooks/useSettings';
import { Loader2 } from 'lucide-react';

type Tab = 'summary' | 'monthExpenses' | 'transactions' | 'history' | 'accountsBalances' | 'add' | 'settings';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [activeTab, setActiveTab] = React.useState<Tab>('summary');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!session) {
    return <Auth />;
  }

  return <MainApp session={session} activeTab={activeTab} setActiveTab={setActiveTab} />;
}

function MainApp({ session, activeTab, setActiveTab }: { session: any, activeTab: Tab, setActiveTab: (t: Tab) => void }) {
  const { group, loading: groupLoading, refresh: refreshGroup } = useFamilyGroup();
  
  const { transactions, loading: txLoading, addTransaction, refresh: refreshTx } = useTransactions(group?.id);
  const { budgets: budget, loading: bgLoading, addBudget, updateBudget, deleteBudget, refresh: refreshBg } = useBudgets(group?.id);
  const { accounts, loading: accLoading, addAccount, updateAccount, deleteAccount, refresh: refreshAcc } = useAccounts(group?.id);
  const { settings, loading: settingsLoading, updateSettings } = useSettings();

  const loading = groupLoading || txLoading || bgLoading || accLoading || settingsLoading;

  const budgetWithSpent = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    return budget.map(cat => {
      const spent = transactions
        .filter(tx => {
          if (tx.category === 'Transferencia' || tx.category === 'Pago Tarjeta') return false;
          if (tx.category !== cat.name) return false;
          const parts = tx.date.split('-');
          if (parts.length < 2) return false;
          const txYear = parseInt(parts[0], 10);
          const txMonth = parseInt(parts[1], 10) - 1;
          return txYear === currentYear && txMonth === currentMonth;
        })
        .reduce((sum, tx) => {
          const isExpenseCategory = cat.type === 'expense';
          const isExpenseTransaction = tx.type === 'expense';
          
          if (isExpenseCategory) {
            return sum + (isExpenseTransaction ? tx.amount : -tx.amount);
          } else {
            return sum + (!isExpenseTransaction ? tx.amount : -tx.amount);
          }
        }, 0);
      return { ...cat, spent };
    });
  }, [budget, transactions]);

  const handleUpdateTransaction = async (updatedTx: Transaction) => {
    try {
      const { error } = await supabase.from('transacciones').update({
        descripcion: updatedTx.merchant,
        monto: updatedTx.amount,
        currency: updatedTx.currency,
        impuestos: updatedTx.taxes,
        fecha: updatedTx.date,
        categoria: updatedTx.category,
        bank_account_id: updatedTx.bankAccountId,
        metodo_pago: updatedTx.paymentMethod,
        tipo: updatedTx.type
      }).eq('id', updatedTx.id);
      
      if (error) throw error;
      refreshTx();
      refreshAcc();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      const { error } = await supabase.from('transacciones').delete().eq('id', id);
      if (error) throw error;
      refreshTx();
      refreshAcc();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleTransfer = async (fromId: string, toId: string, amount: number) => {
    const fromAcc = accounts.find(a => a.id === fromId);
    const toAcc = accounts.find(a => a.id === toId);

    if (!fromAcc || !toAcc) return;
    
    if (group?.rol !== 'admin_hogar') {
        alert("Solo el Administrador del Hogar puede realizar transferencias entre cuentas.");
        return;
    }

    try {
      // Create both expense and income transactions for the transfer. 
      // The database trigger will automatically update the account balances.
      await supabase.from('transacciones').insert([
        {
          descripcion: `Transferencia a ${toAcc.name}`,
          monto: amount,
          fecha: new Date().toISOString().split('T')[0],
          categoria: toAcc.type === 'credit' ? 'Pago Tarjeta' : 'Transferencia',
          metodo_pago: fromAcc.name,
          tipo: 'expense',
          grupo_id: group.id,
          currency: fromAcc.currency,
          bank_account_id: fromAcc.id
        },
        {
          descripcion: `Transferencia desde ${fromAcc.name}`,
          monto: amount,
          fecha: new Date().toISOString().split('T')[0],
          categoria: 'Transferencia',
          metodo_pago: toAcc.name,
          tipo: 'income',
          grupo_id: group.id,
          currency: toAcc.currency,
          bank_account_id: toAcc.id
        }
      ]);

      refreshAcc();
      refreshTx();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleUpdateBudgets = async (id: string, updates: Partial<BudgetCategory>) => {
    await updateBudget(id, updates);
  };

  // Lógica de Onboarding
  if (!loading && !group) {
    const handleCreateFamily = async () => {
      const name = prompt("Ingresa un nombre para tu nueva familia:");
      if (!name) return;
      try {
        const { error } = await supabase.rpc('create_family_group', { family_name: name });
        if (error) throw error;
        alert("¡Familia creada con éxito!");
        refreshGroup();
      } catch (err: any) {
        alert(err.message);
      }
    };

    return (
      <div className="min-h-screen bg-background text-text flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-surface p-8 rounded-3xl border border-surface-high shadow-2xl max-w-sm w-full">
          <h2 className="text-2xl font-bold mb-4 font-display text-primary">¡Bienvenido a Garuca!</h2>
          <p className="text-text-muted mb-8 text-sm">Parece que aún no perteneces a ninguna familia. Puedes unirte usando un código al registrarte, o crear una nueva ahora.</p>
          <button 
            onClick={handleCreateFamily}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-4 rounded-2xl transition-transform active:scale-95 shadow-lg shadow-primary/20"
          >
            Crear nueva Familia
          </button>
          <button 
            onClick={() => supabase.auth.signOut()}
            className="w-full mt-4 text-text-muted text-sm font-bold uppercase tracking-widest hover:text-white"
          >
            Salir
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
      return (
          <div className="min-h-screen bg-background text-text flex flex-col items-center justify-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
              <p className="text-text-muted font-display tracking-widest uppercase text-xs font-bold">Cargando Garuca Finanzas...</p>
          </div>
      );
  }

  const getHeaderInfo = () => {
    switch (activeTab) {
      case 'summary': {
        const date = new Date();
        const monthName = date.toLocaleString('es-ES', { month: 'long' });
        const title = monthName.charAt(0).toUpperCase() + monthName.slice(1) + ' ' + date.getFullYear();
        return { title, subtitle: group?.nombre || 'Presupuesto Familiar' };
      }
      case 'monthExpenses':
        return { title: 'Presupuesto', subtitle: 'Gastos e Ingresos' };
      case 'transactions':
        return { title: 'Transacciones', subtitle: 'Listado Mensual' };
      case 'history':
        return { title: 'Registros', subtitle: 'Histórico' };
      case 'accountsBalances':
        return { title: 'Cuentas y Tarjetas', subtitle: 'Balance Financiero' };
      case 'add':
        return { title: 'Añadir Transacción', subtitle: 'Registro Diario', showBack: true };
      case 'settings':
        return { title: 'Ajustes', subtitle: 'Configuración de Perfil' };
      default:
        return { title: 'Garuca', subtitle: 'Finanzas Familiares' };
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
      rightAction={
          <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab('settings')} className="text-text-muted hover:text-white transition-colors">
                 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </button>
              <button onClick={() => supabase.auth.signOut()} className="text-[10px] uppercase font-bold text-red-400 hover:text-red-300">Salir</button>
          </div>
      }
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
              transactions={transactions}
            />
          )}
          {activeTab === 'monthExpenses' && (
            <BudgetView 
              budget={budgetWithSpent}
              onUpdateBudget={handleUpdateBudgets}
              onAddBudget={async (cat) => { await addBudget(cat); }}
              onDeleteBudget={async (id) => { await deleteBudget(id); }}
            />
          )}
          {activeTab === 'transactions' && (
            <TransactionsList 
              transactions={transactions} 
              onUpdate={handleUpdateTransaction}
              onDelete={handleDeleteTransaction}
              onAdd={() => setActiveTab('add')}
              budget={budget}
              accounts={accounts}
            />
          )}
          {activeTab === 'history' && (
            <HistoryView transactions={transactions} />
          )}
          {activeTab === 'accountsBalances' && (
            <AccountsView 
              accounts={accounts}
              onAddAccount={async (a) => { await addAccount(a); }}
              onUpdateAccount={async (a) => { await updateAccount(a.id, a); }}
              onRemoveAccount={async (id) => { await deleteAccount(id); }}
              onTransfer={handleTransfer}
              onReorderAccount={(id, dir) => { /* Optional reordering */ }}
              defaultCurrency="USD"
            />
          )}
          {activeTab === 'add' && (
            <AddTransaction 
              onAdd={async (tx) => {
                  await addTransaction(tx);
                  refreshAcc();
                  setActiveTab('transactions');
              }}
              onCancel={() => setActiveTab('summary')}
              budget={budget}
              accounts={accounts}
              defaultCurrency="USD"
            />
          )}
          {activeTab === 'settings' && (
            <SettingsView 
              settings={settings} 
              onUpdateSettings={updateSettings} 
              group={group}
            />
          )}
        </motion.div>
      </AnimatePresence>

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
