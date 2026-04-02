import React from 'react';
import { TrendingUp, Plus, CreditCard, Landmark, AlertTriangle, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { MOCK_ACCOUNTS, MOCK_HISTORY } from '../constants';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { BudgetCategory, BankAccount } from '../types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

interface DashboardProps {
  onSeeAccounts: () => void;
  onAddIncome: () => void;
  budget: BudgetCategory[];
  accounts: BankAccount[];
}

export default function Dashboard({ onSeeAccounts, onAddIncome, budget, accounts }: DashboardProps) {
  const usdAccounts = accounts.filter(a => a.currency === 'USD');
  const copAccounts = accounts.filter(a => a.currency === 'COP');

  const usdBalance = usdAccounts.reduce((sum, a) => sum + a.balance, 0);
  const copBalance = copAccounts.reduce((sum, a) => sum + a.balance, 0);

  const usdBudget = budget.filter(b => b.currency === 'USD' && b.type === 'expense');
  const copBudget = budget.filter(b => b.currency === 'COP' && b.type === 'expense');

  const usdIncomeBudget = budget.filter(b => b.currency === 'USD' && b.type === 'income');
  const copIncomeBudget = budget.filter(b => b.currency === 'COP' && b.type === 'income');

  const usdTotalBudgeted = usdBudget.reduce((sum, b) => sum + b.budgeted, 0);
  const usdTotalSpent = usdBudget.reduce((sum, b) => sum + b.spent, 0);
  const usdProgress = usdTotalBudgeted > 0 ? Math.min((usdTotalSpent / usdTotalBudgeted) * 100, 100) : 0;

  const copTotalBudgeted = copBudget.reduce((sum, b) => sum + b.budgeted, 0);
  const copTotalSpent = copBudget.reduce((sum, b) => sum + b.spent, 0);
  const copProgress = copTotalBudgeted > 0 ? Math.min((copTotalSpent / copTotalBudgeted) * 100, 100) : 0;

  const usdTotalIncomeGoal = usdIncomeBudget.reduce((sum, b) => sum + b.budgeted, 0);
  const usdTotalIncomeEarned = usdIncomeBudget.reduce((sum, b) => sum + b.spent, 0);
  const usdIncomeProgress = usdTotalIncomeGoal > 0 ? Math.min((usdTotalIncomeEarned / usdTotalIncomeGoal) * 100, 100) : 0;

  const copTotalIncomeGoal = copIncomeBudget.reduce((sum, b) => sum + b.budgeted, 0);
  const copTotalIncomeEarned = copIncomeBudget.reduce((sum, b) => sum + b.spent, 0);
  const copIncomeProgress = copTotalIncomeGoal > 0 ? Math.min((copTotalIncomeEarned / copTotalIncomeGoal) * 100, 100) : 0;

  const chartData = [...MOCK_HISTORY].reverse().map(item => ({
    ...item,
    displayMonth: item.month.substring(0, 3)
  }));

  const CustomTooltip = ({ active, payload, label, type }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface-high border border-surface-highest/30 p-3 rounded-xl shadow-2xl backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">{label}</p>
          <p className={cn(
            "text-sm font-bold font-display",
            type === 'income' ? "text-emerald-400" : "text-primary"
          )}>
            ${payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderSummary = (
    title: string, 
    balance: number, 
    spent: number, 
    budgeted: number, 
    progress: number, 
    earned: number,
    goal: number,
    incomeProgress: number,
    currency: string
  ) => {
    const symbol = currency === 'USD' ? '$' : 'COL$';
    const isOver = spent > budgeted;
    const isGoalReached = earned >= goal && goal > 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center py-4 space-y-2">
          <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mb-1 font-display">{title} Available</p>
          <h3 className="text-4xl font-extrabold tracking-tight font-display">{symbol}{balance.toLocaleString()}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Spending Progress */}
          <section className="rounded-xl p-5 bg-surface border border-surface-highest/20">
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-end">
                <div className="flex flex-col">
                  <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1 font-display">Spending</p>
                  <p className="text-lg font-bold font-display">Expenses</p>
                </div>
                <p className={cn("text-lg font-bold font-display", isOver ? "text-red-400" : "text-primary")}>
                  {symbol}{spent.toLocaleString()} <span className="text-text-muted font-normal text-sm">spent</span>
                </p>
              </div>
              <div className="relative w-full h-3 bg-surface-highest/30 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={cn("absolute top-0 left-0 h-full rounded-full shadow-lg", isOver ? "bg-red-400 shadow-red-400/20" : "bg-primary shadow-primary/20")} 
                />
              </div>
              <div className="flex justify-between items-center text-[9px] font-bold font-display">
                <span className="text-text-muted">Limit: {symbol}{budgeted.toLocaleString()}</span>
                <span className={isOver ? "text-red-400" : "text-primary"}>
                  {isOver ? "OVER" : `${progress.toFixed(0)}%`}
                </span>
              </div>
            </div>
          </section>

          {/* Income Summary */}
          <section className="rounded-xl p-5 bg-surface border border-surface-highest/20">
            <div className="flex flex-col gap-4 h-full justify-center">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1 font-display">Monthly</p>
                  <p className="text-lg font-bold font-display">Total Income</p>
                </div>
                <div className="size-10 rounded-full bg-emerald-400/10 flex items-center justify-center text-emerald-400">
                  <TrendingUp size={20} />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <h4 className="text-3xl font-extrabold text-emerald-400 font-display">
                  {symbol}{earned.toLocaleString()}
                </h4>
                <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Earned</span>
              </div>
              <p className="text-[9px] text-text-muted font-medium leading-relaxed">
                Total accumulated income from all sources in {currency} for this period.
              </p>
            </div>
          </section>
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 py-6 space-y-8">
      {/* USA Summary */}
      {renderSummary(
        "USA", 
        usdBalance, 
        usdTotalSpent, 
        usdTotalBudgeted, 
        usdProgress, 
        usdTotalIncomeEarned,
        usdTotalIncomeGoal,
        usdIncomeProgress,
        'USD'
      )}

      {/* Colombia Summary */}
      {renderSummary(
        "Colombia", 
        copBalance, 
        copTotalSpent, 
        copTotalBudgeted, 
        copProgress, 
        copTotalIncomeEarned,
        copTotalIncomeGoal,
        copIncomeProgress,
        'COP'
      )}

      {/* Monthly Trends Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 px-1">
          <BarChart3 size={16} className="text-primary" />
          <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Monthly Trends</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Expenses Trend */}
          <div className="bg-surface border border-surface-highest/10 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1 font-display">Historical</p>
                <h5 className="text-lg font-bold font-display">Expense Behavior</h5>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <ArrowDownRight size={18} />
              </div>
            </div>
            
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="displayMonth" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip type="expense" />} />
                  <Area 
                    type="monotone" 
                    dataKey="spent" 
                    stroke="var(--color-primary)" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorSpent)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Income Trend */}
          <div className="bg-surface border border-surface-highest/10 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1 font-display">Historical</p>
                <h5 className="text-lg font-bold font-display">Income Behavior</h5>
              </div>
              <div className="p-2 bg-emerald-400/10 rounded-lg text-emerald-400">
                <ArrowUpRight size={18} />
              </div>
            </div>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="displayMonth" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip type="income" />} />
                  <Area 
                    type="monotone" 
                    dataKey="income" 
                    stroke="#34d399" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorIncome)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Action Button */}
      <div className="flex justify-center">
        <button 
          onClick={onAddIncome}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 rounded-full text-xs font-bold font-display uppercase tracking-widest hover:bg-emerald-500/20 transition-all active:scale-95 shadow-lg shadow-emerald-500/5"
        >
          <Plus size={16} />
          Report Expense and Income
        </button>
      </div>

      {/* Bank Accounts */}
      <section className="space-y-6">
        <div className="flex justify-between items-center px-1">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Bank Accounts</h4>
          <button 
            onClick={onSeeAccounts}
            className="text-primary text-[10px] font-bold uppercase tracking-wider"
          >
            See All
          </button>
        </div>

        {/* USD Accounts */}
        <div className="space-y-3">
          <p className="text-[9px] font-bold uppercase tracking-widest text-primary/60 px-1">USA (USD)</p>
          <div className="flex flex-col gap-3">
            {usdAccounts.map((account) => (
              <div key={account.id} className="flex items-center justify-between p-4 bg-surface rounded-xl border border-surface-highest/10 hover:border-primary/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="relative size-10 flex items-center justify-center">
                    <div className={cn("absolute inset-0 rounded-full opacity-20", account.color)} />
                    <Landmark size={20} className={cn(account.color.replace('bg-', 'text-'))} />
                  </div>
                  <div>
                    <p className="font-bold text-sm font-display">{account.name}</p>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-tight">
                      {account.bank} • ...{account.lastFour}
                    </p>
                  </div>
                </div>
                <p className={cn(
                  "font-bold text-sm font-display",
                  account.balance < 0 ? "text-red-400" : "text-white"
                )}>
                  ${account.balance.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* COP Accounts */}
        <div className="space-y-3">
          <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-500/60 px-1">Colombia (COP)</p>
          <div className="flex flex-col gap-3">
            {copAccounts.map((account) => (
              <div key={account.id} className="flex items-center justify-between p-4 bg-surface rounded-xl border border-surface-highest/10 hover:border-emerald-500/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="relative size-10 flex items-center justify-center">
                    <div className={cn("absolute inset-0 rounded-full opacity-20", account.color)} />
                    <Landmark size={20} className={cn(account.color.replace('bg-', 'text-'))} />
                  </div>
                  <div>
                    <p className="font-bold text-sm font-display">{account.name}</p>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-tight">
                      {account.bank} • ...{account.lastFour}
                    </p>
                  </div>
                </div>
                <p className={cn(
                  "font-bold text-sm font-display",
                  account.balance < 0 ? "text-red-400" : "text-white"
                )}>
                  COL${account.balance.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
