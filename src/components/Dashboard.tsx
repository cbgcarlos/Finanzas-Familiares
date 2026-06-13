import React, { useState, useMemo } from 'react';
import { TrendingUp, Plus, Landmark, AlertTriangle, BarChart3, ArrowUpRight, ArrowDownRight, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, fmt } from '../lib/utils';
import { BudgetCategory, BankAccount, Transaction } from '../types';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface DashboardProps {
  onSeeAccounts: () => void;
  onAddIncome: () => void;
  budget: BudgetCategory[];
  accounts: BankAccount[];
  transactions: Transaction[]; // Añadimos transacciones para cálculos reales
}

export default function Dashboard({ onSeeAccounts, onAddIncome, budget, accounts, transactions }: DashboardProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'COP'>('USD');

  // --- CÁLCULOS POR MONEDA ---
  const usdAccounts = accounts.filter(a => a.currency === 'USD');
  const copAccounts = accounts.filter(a => a.currency === 'COP');

  const usdLiquidity = usdAccounts.filter(a => a.balance > 0).reduce((sum, a) => sum + a.balance, 0);
  const usdDebt = Math.abs(usdAccounts.filter(a => a.balance < 0).reduce((sum, a) => sum + a.balance, 0));

  const copLiquidity = copAccounts.filter(a => a.balance > 0).reduce((sum, a) => sum + a.balance, 0);
  const copDebt = Math.abs(copAccounts.filter(a => a.balance < 0).reduce((sum, a) => sum + a.balance, 0));

  // --- PRESUPUESTO ---
  const filteredBudget = budget.filter(b => b.currency === selectedCurrency);
  const totalBudgeted = filteredBudget.filter(b => b.type === 'expense').reduce((sum, b) => sum + b.budgeted, 0);
  const totalSpent = filteredBudget.filter(b => b.type === 'expense').reduce((sum, b) => sum + b.spent, 0);
  const totalEarned = filteredBudget.filter(b => b.type === 'income').reduce((sum, b) => sum + b.spent, 0);

  // --- LÓGICA DE GRÁFICOS REALES ---
  const chartData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }).reverse();

    return last6Months.map(month => {
      const monthTxs = transactions.filter(t => 
        t.date.startsWith(month) && 
        t.currency === selectedCurrency &&
        t.category !== 'Transferencia' &&
        t.category !== 'Pago Tarjeta'
      );
      return {
        month: month,
        displayMonth: new Date(month + "-01").toLocaleDateString('es-CO', { month: 'short', timeZone: 'UTC' }),
        spent: monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
        earned: monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
      };
    });
  }, [transactions, selectedCurrency]);

  const CustomTooltip = ({ active, payload, label, type }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface-high border border-surface-highest/30 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">{label}</p>
          <p className={cn("text-sm font-bold font-display", type === 'income' ? "text-success" : "text-primary")}>
            {selectedCurrency === 'USD' ? '$' : 'COL$'} {fmt(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderSummaryCard = (title: string, liquidity: number, debt: number, currency: string) => (
    <div className="bg-surface/50 border border-surface-highest/10 rounded-3xl p-6 backdrop-blur-md relative overflow-hidden group">
      <div className="relative z-10 space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest font-display">Liquidez {title}</p>
            <h3 className="text-2xl font-bold font-display text-success">
              {currency === 'USD' ? '$' : 'COL$'}{fmt(liquidity)}
            </h3>
          </div>
          <div className="text-right space-y-1">
            <p className="text-red-400/70 text-[10px] font-bold uppercase tracking-widest font-display">Deuda Total</p>
            <h4 className="text-xl font-bold font-display text-red-500 flex items-center justify-end gap-2">
              {debt > 0 && <AlertTriangle size={16} className="animate-pulse" />}
              {currency === 'USD' ? '$' : 'COL$'}{fmt(debt)}
            </h4>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="px-4 py-6 space-y-8">
      {/* SECCIÓN RESUMEN GLOBAL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderSummaryCard("USA", usdLiquidity, usdDebt, 'USD')}
        {renderSummaryCard("Colombia", copLiquidity, copDebt, 'COP')}
      </div>

      {/* SELECTOR DE ANÁLISIS DETALLADO */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-primary" />
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Análisis Detallado</h4>
          </div>
          <div className="flex bg-surface rounded-lg p-1 border border-surface-highest/20">
            <button
              onClick={() => setSelectedCurrency('USD')}
              className={cn("px-3 py-1 text-[10px] font-bold rounded-md transition-all", selectedCurrency === 'USD' ? "bg-primary text-black" : "text-text-muted")}
            >
              USD
            </button>
            <button
              onClick={() => setSelectedCurrency('COP')}
              className={cn("px-3 py-1 text-[10px] font-bold rounded-md transition-all", selectedCurrency === 'COP' ? "bg-success text-black" : "text-gray-400")}
            >
              COP
            </button>
          </div>
        </div>

        {/* GRÁFICOS REALES SEGÚN MONEDA SELECCIONADA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface-highest/50 border border-surface-highest/30 rounded-2xl p-6">
            <h5 className="text-sm font-bold font-display mb-4">Tendencia de Gastos ({selectedCurrency})</h5>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="displayMonth" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip type="expense" />} />
                  <Area type="monotone" dataKey="spent" stroke="var(--color-primary)" strokeWidth={3} fill="url(#colorSpent)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-surface-highest/50 border border-surface-highest/30 rounded-2xl p-6">
            <h5 className="text-sm font-bold font-display mb-4">Ingresos Mensuales ({selectedCurrency})</h5>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorEarned" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-secondary)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--color-secondary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="displayMonth" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip type="income" />} />
                  <Area type="monotone" dataKey="earned" stroke="var(--color-secondary)" strokeWidth={3} fill="url(#colorEarned)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* CUENTAS BANCARIAS ORGANIZADAS */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Cuentas y Balances</h4>
          <button onClick={onSeeAccounts} className="text-primary text-[10px] font-bold uppercase tracking-wider">Ver Todas</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-[9px] font-bold text-primary/60 px-1 uppercase tracking-widest">USA - USD</p>
            {usdAccounts.map(account => (
              <div key={account.id} className="flex justify-between p-4 bg-surface rounded-xl border border-white/5">
                <span className="text-sm font-bold">{account.name}</span>
                <span className="text-sm font-bold text-on-surface">${fmt(account.balance)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-bold text-success/60 px-1 uppercase tracking-widest">Colombia - COP</p>
            {copAccounts.map(account => (
              <div key={account.id} className="flex justify-between p-4 bg-surface rounded-xl border border-white/5">
                <span className="text-sm font-bold">{account.name}</span>
                <span className="text-sm font-bold text-success">COL${fmt(account.balance)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}