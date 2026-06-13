import React, { useState } from 'react';
import { 
  ShoppingCart, Home, Film, Bus, AlertTriangle, Share2, 
  Zap, Fuel, Smartphone, Wifi, HeartPulse, Car, Leaf, 
  Dumbbell, Droplets, Navigation, Scissors, GraduationCap, Globe, Settings2,
  TrendingUp, Landmark, Edit2, ChevronUp, ChevronDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn, fmt } from '../lib/utils';
import { BudgetCategory } from '../types';
import { MOCK_BUDGET } from '../constants';
import BudgetEditModal from './BudgetEditModal';

const ICON_MAP: Record<string, any> = {
  Home,
  ShoppingCart,
  Film,
  Bus,
  Zap,
  Fuel,
  Smartphone,
  Wifi,
  HeartPulse,
  Car,
  Leaf,
  Dumbbell,
  Droplets,
  Navigation,
  Scissors,
  GraduationCap,
  Globe,
  TrendingUp,
  Landmark
};

interface BudgetViewProps {
  budget: BudgetCategory[];
  onUpdateBudget: (id: string, updates: Partial<BudgetCategory>) => void;
  onAddBudget: (cat: Omit<BudgetCategory, 'id' | 'spent'>) => void;
  onDeleteBudget: (id: string) => void;
  onReorderCategory?: (id: string, direction: 'up' | 'down') => void;
}

export default function BudgetView({ budget, onUpdateBudget, onAddBudget, onDeleteBudget, onReorderCategory }: BudgetViewProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeType, setActiveType] = useState<'expense' | 'income'>('expense');
  const [selectedCategoryForEdit, setSelectedCategoryForEdit] = useState<BudgetCategory | null>(null);

  const handleEditCategory = (category: BudgetCategory) => {
    setSelectedCategoryForEdit(category);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsEditModalOpen(false);
    setSelectedCategoryForEdit(null);
  };

  const filteredBudget = budget.filter(cat => cat.type === activeType).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const usdCategories = filteredBudget.filter(cat => cat.currency === 'USD');
  const copCategories = filteredBudget.filter(cat => cat.currency === 'COP');

  const usdBudgeted = usdCategories.reduce((sum, cat) => sum + cat.budgeted, 0);
  const usdSpent = usdCategories.reduce((sum, cat) => sum + cat.spent, 0);
  const usdOver = usdSpent > usdBudgeted;
  const usdDiff = usdBudgeted - usdSpent;

  const copBudgeted = copCategories.reduce((sum, cat) => sum + cat.budgeted, 0);
  const copSpent = copCategories.reduce((sum, cat) => sum + cat.spent, 0);
  const copOver = copSpent > copBudgeted;
  const copDiff = copBudgeted - copSpent;

  const renderSummary = (title: string, spent: number, budgeted: number, diff: number, isOver: boolean, currency: string) => {
    const symbol = currency === 'USD' ? '$' : 'COL$';
    const isIncome = activeType === 'income';
    const isGoalReached = spent >= budgeted && budgeted > 0;

    return (
      <section className="rounded-2xl p-6 bg-surface border border-surface-highest/20 relative overflow-hidden">
        <div className={cn(
          "absolute -top-10 -left-10 w-32 h-32 blur-3xl rounded-full",
          isIncome 
            ? "bg-success/5"
            : (isOver ? "bg-red-500/5" : "bg-primary/5")
        )}></div>
        <div className="flex justify-between items-center mb-6 relative z-10">
          <div>
            <p className="text-text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-1 font-display">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className={cn(
                "text-3xl font-extrabold tracking-tight font-display", 
                isIncome 
                  ? "text-success"
                  : (isOver ? "text-red-400" : "text-primary")
              )}>
                {spent < 0 ? '-' : ''}{symbol}{fmt(Math.abs(spent))}
              </h3>
              {!isIncome && <span className="text-sm text-text-muted font-medium font-display">/ {symbol}{fmt(budgeted)}</span>}
            </div>
          </div>
          <div className={cn(
            "size-10 rounded-full flex items-center justify-center",
            isIncome
              ? "bg-success/10 text-success"
              : (isOver ? "bg-red-400/10 text-red-400" : "bg-primary/10 text-primary")
          )}>
            {isIncome ? <TrendingUp size={20} /> : (isOver ? <AlertTriangle size={20} /> : <Share2 size={20} />)}
          </div>
        </div>
        
        {!isIncome && (
          <>
            <div className="w-full h-3 bg-surface-highest/20 rounded-full overflow-hidden mb-4 relative z-10">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, Math.min((spent / budgeted) * 100, 100))}%` }}
                transition={{ duration: 1 }}
                className={cn(
                  "h-full rounded-full", 
                  isOver ? "bg-red-400" : "bg-primary")
                } 
              />
            </div>
            <div className="flex justify-between items-center text-[11px] relative z-10 font-display">
              <span className="text-text-muted font-bold uppercase tracking-wider">
                {isOver ? "Over Budget by" : "Remaining Budget"}
              </span>
              <span className={cn(
                "font-extrabold text-sm", 
                isOver ? "text-red-400" : "text-primary")}>
                {symbol}{fmt(Math.abs(diff))}
              </span>
            </div>
          </>
        )}
        {isIncome && (
          <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest relative z-10">
            Total accumulated earnings for this period
          </p>
        )}
      </section>
    );
  };

  const renderCategories = (categories: typeof MOCK_BUDGET, title: string) => {
    if (categories.length === 0) return null;
    const isIncome = activeType === 'income';

    return (
      <section className="space-y-4">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted px-1">{title}</h4>
        <div className="flex flex-col gap-4">
          {categories.map((category) => {
            const Icon = ICON_MAP[category.icon] || Home;
            const isOver = category.spent > category.budgeted;
            const remaining = category.budgeted - category.spent;
            const rawProgress = category.budgeted > 0 ? (category.spent / category.budgeted) * 100 : (category.spent > 0 ? 100 : 0);
            const progress = Math.max(0, Math.min(rawProgress, 100));
            const symbol = category.currency === 'USD' ? '$' : 'COL$';

            return (
              <div key={category.id} className="bg-surface rounded-xl p-4 border border-surface-highest/10 flex flex-col gap-4 transition-all hover:border-primary/20">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "size-10 rounded-lg flex items-center justify-center",
                      isIncome ? "bg-success/10 text-success" : (isOver ? "bg-red-400/10 text-red-400" : "bg-primary/10 text-primary")
                    )}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <p className="font-extrabold text-lg font-display">{category.name}</p>
                        <button 
                          onClick={() => handleEditCategory(category)}
                          className="p-1 text-text-muted hover:text-primary transition-colors ml-1"
                          title="Edit"
                        >
                          <Edit2 size={12} />
                        </button>
                        {onReorderCategory && (
                          <div className="flex flex-col ml-1">
                            <button 
                              onClick={() => onReorderCategory(category.id, 'up')}
                              className="text-text-muted hover:text-white transition-colors"
                              title="Move Up"
                            >
                              <ChevronUp size={12} />
                            </button>
                            <button 
                              onClick={() => onReorderCategory(category.id, 'down')}
                              className="text-text-muted hover:text-white transition-colors"
                              title="Move Down"
                            >
                              <ChevronDown size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                      {!isIncome && (
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-tight",
                          isOver ? "text-red-400" : "text-primary"
                        )}>
                          {isOver ? "Over Budget" : `${progress.toFixed(0)}% Used`}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn("font-extrabold text-2xl font-display", isIncome ? "text-success" : (remaining < 0 ? "text-red-400" : "text-primary"))}>
                      {symbol}{fmt(isIncome ? category.spent : Math.abs(remaining))}
                    </p>
                    <p className="text-sm text-text-muted font-bold uppercase tracking-tight font-display">
                      {isIncome ? "Earned" : (remaining >= 0 ? "Remaining" : "Overspent")}
                    </p>
                  </div>
                </div>

                {/* Progress Bar - Only for Expense */}
                {!isIncome && (
                  <div className="space-y-2">
                    <div className="w-full h-1.5 bg-surface-highest/10 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className={cn("h-full rounded-full", isOver ? "bg-red-400" : "bg-primary")}
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-xs text-text-muted font-bold uppercase font-display">Budget</span>
                        <span className="text-base font-bold font-display">{symbol}{fmt(category.budgeted)}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-text-muted font-bold uppercase font-display">Spent</span>
                        <span className={cn("text-base font-bold font-display", isOver && "text-red-400")}>
                          {category.spent < 0 ? '-' : ''}{symbol}{fmt(Math.abs(category.spent))}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="px-4 py-4 space-y-8">
      {/* Type Switcher */}
      <div className="flex p-1 bg-surface rounded-2xl border border-surface-highest/20">
        <button 
          onClick={() => setActiveType('expense')}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-all font-display",
            activeType === 'expense' ? "bg-primary text-background-dark shadow-lg shadow-primary/20" : "text-text-muted hover:text-white"
          )}
        >
          Expenses
        </button>
        <button 
          onClick={() => setActiveType('income')}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-all font-display",
            activeType === 'income' ? "bg-success text-background-dark shadow-lg shadow-success/20" : "text-text-muted hover:text-white"
          )}
        >
          Income
        </button>
      </div>

      <div className="flex justify-between items-center px-1">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted">Budget Overview</h4>
        <button 
          onClick={() => setIsEditModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/30 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-primary/20 transition-all active:scale-95"
        >
          <Settings2 size={14} />
          Manage Budget
        </button>
      </div>

      <div className="space-y-4">
        {renderSummary(
          activeType === 'income' ? "USA Income (USD)" : "USA Budget (USD)", 
          usdSpent, usdBudgeted, usdDiff, usdOver, 'USD'
        )}
        {renderSummary(
          activeType === 'income' ? "Colombia Income (COP)" : "Colombia Budget (COP)", 
          copSpent, copBudgeted, copDiff, copOver, 'COP'
        )}
      </div>

      <div className="space-y-8">
        {renderCategories(usdCategories, "USA Breakdowns")}
        {renderCategories(copCategories, "Colombia Breakdowns")}
      </div>

      <BudgetEditModal 
        isOpen={isEditModalOpen}
        onClose={handleCloseModal}
        budget={budget}
        onUpdateBudget={onUpdateBudget}
        onAddBudget={onAddBudget}
        onDeleteBudget={onDeleteBudget}
        defaultType={activeType}
        initialCategory={selectedCategoryForEdit}
      />
    </div>
  );
}
