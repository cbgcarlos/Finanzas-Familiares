import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, ShoppingCart, Home, Film, Bus, Zap, Fuel, Smartphone, Wifi, HeartPulse, Car, Leaf, Dumbbell, Droplets, Navigation, Scissors, GraduationCap, Globe, TrendingUp, Landmark } from 'lucide-react';
import { BudgetCategory } from '../types';
import { cn } from '../lib/utils';

const ICONS = [
  { name: 'ShoppingCart', icon: ShoppingCart },
  { name: 'Home', icon: Home },
  { name: 'Film', icon: Film },
  { name: 'Bus', icon: Bus },
  { name: 'Zap', icon: Zap },
  { name: 'Fuel', icon: Fuel },
  { name: 'Smartphone', icon: Smartphone },
  { name: 'Wifi', icon: Wifi },
  { name: 'HeartPulse', icon: HeartPulse },
  { name: 'Car', icon: Car },
  { name: 'Leaf', icon: Leaf },
  { name: 'Dumbbell', icon: Dumbbell },
  { name: 'Droplets', icon: Droplets },
  { name: 'Navigation', icon: Navigation },
  { name: 'Scissors', icon: Scissors },
  { name: 'GraduationCap', icon: GraduationCap },
  { name: 'Globe', icon: Globe },
  { name: 'TrendingUp', icon: TrendingUp },
  { name: 'Landmark', icon: Landmark },
];

interface BudgetEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  budget: BudgetCategory[];
  onUpdateBudget: (budget: BudgetCategory[]) => void;
  defaultType?: 'expense' | 'income';
  initialCategory?: BudgetCategory | null;
}

export default function BudgetEditModal({ isOpen, onClose, budget, onUpdateBudget, defaultType = 'expense', initialCategory = null }: BudgetEditModalProps) {
  const [editingCategory, setEditingCategory] = useState<Partial<BudgetCategory> | null>(initialCategory);
  const [localBudget, setLocalBudget] = useState<BudgetCategory[]>(budget);
  const [filterType, setFilterType] = useState<'expense' | 'income'>(initialCategory?.type || defaultType);

  useEffect(() => {
    if (isOpen) {
      setLocalBudget(budget);
      if (initialCategory) {
        setEditingCategory(initialCategory);
        setFilterType(initialCategory.type);
      } else {
        setEditingCategory(null);
        setFilterType(defaultType);
      }
    }
  }, [isOpen, budget, initialCategory, defaultType]);

  if (!isOpen) return null;

  const handleSaveCategory = () => {
    if (!editingCategory?.name) return;
    if (editingCategory.type === 'expense' && !editingCategory?.budgeted) return;

    let updatedBudget: BudgetCategory[];
    const categoryToSave = {
      ...editingCategory,
      budgeted: editingCategory.type === 'income' ? (editingCategory.budgeted || 0) : editingCategory.budgeted
    };

    if (editingCategory.id) {
      updatedBudget = localBudget.map(cat => cat.id === editingCategory.id ? (categoryToSave as BudgetCategory) : cat);
    } else {
      const newCategory: BudgetCategory = {
        ...(categoryToSave as BudgetCategory),
        id: Date.now().toString(),
        spent: 0,
        type: editingCategory.type || 'expense',
      };
      updatedBudget = [...localBudget, newCategory];
    }
    setLocalBudget(updatedBudget);
    setEditingCategory(null);
  };

  const handleDeleteCategory = (id: string) => {
    setLocalBudget(localBudget.filter(cat => cat.id !== id));
  };

  const handleFinalSave = () => {
    onUpdateBudget(localBudget);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background-dark/80 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-2xl rounded-2xl border border-surface-highest/20 shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-6 border-bottom border-surface-highest/10 flex justify-between items-center">
          <h2 className="text-xl font-bold font-display">Manage Budget Categories</h2>
          <button onClick={onClose} className="text-text-muted hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {editingCategory ? (
            <div className="space-y-4 bg-surface-highest/5 p-6 rounded-xl border border-primary/20">
              <h3 className="text-sm font-bold uppercase tracking-widest text-primary">
                {editingCategory.id ? 'Edit Category' : `New ${editingCategory.type === 'income' ? 'Income' : 'Expense'} Category`}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Name</label>
                  <input 
                    className="w-full bg-surface border-surface-highest/30 border rounded-lg py-2 px-3 text-white focus:border-primary outline-none"
                    value={editingCategory.name || ''}
                    onChange={e => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    placeholder="Category Name"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Type</label>
                  <select 
                    className="w-full bg-surface border-surface-highest/30 border rounded-lg py-2 px-3 text-white focus:border-primary outline-none"
                    value={editingCategory.type || 'expense'}
                    onChange={e => setEditingCategory({ ...editingCategory, type: e.target.value as 'expense' | 'income' })}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                {editingCategory.type !== 'income' && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Budgeted Amount</label>
                    <input 
                      type="number"
                      className="w-full bg-surface border-surface-highest/30 border rounded-lg py-2 px-3 text-white focus:border-primary outline-none"
                      value={editingCategory.budgeted || ''}
                      onChange={e => setEditingCategory({ ...editingCategory, budgeted: parseFloat(e.target.value) })}
                      placeholder="0.00"
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Currency</label>
                  <select 
                    className="w-full bg-surface border-surface-highest/30 border rounded-lg py-2 px-3 text-white focus:border-primary outline-none"
                    value={editingCategory.currency || 'USD'}
                    onChange={e => setEditingCategory({ ...editingCategory, currency: e.target.value as 'USD' | 'COP' })}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="COP">COP (COL$)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Description</label>
                  <input 
                    className="w-full bg-surface border-surface-highest/30 border rounded-lg py-2 px-3 text-white focus:border-primary outline-none"
                    value={editingCategory.description || ''}
                    onChange={e => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    placeholder="Brief description"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">Icon</label>
                <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
                  {ICONS.map(({ name, icon: Icon }) => (
                    <button
                      key={name}
                      onClick={() => setEditingCategory({ ...editingCategory, icon: name })}
                      className={cn(
                        "size-10 rounded-lg flex items-center justify-center transition-all border",
                        editingCategory.icon === name 
                          ? "bg-primary/20 border-primary text-primary" 
                          : "bg-surface border-surface-highest/10 text-text-muted hover:border-primary/30"
                      )}
                    >
                      <Icon size={18} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={handleSaveCategory}
                  className="flex-1 bg-primary text-background-dark font-bold py-2 rounded-lg text-sm hover:bg-primary/90 transition-all"
                >
                  {editingCategory.id ? 'Update' : 'Add'} Category
                </button>
                <button 
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 border border-surface-highest/30 rounded-lg text-sm font-bold text-text-muted hover:text-white transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setEditingCategory({ currency: 'USD', icon: 'ShoppingCart', type: filterType })}
              className="w-full py-4 border-2 border-dashed border-surface-highest/30 rounded-xl text-primary font-bold flex items-center justify-center gap-2 hover:bg-primary/5 transition-all"
            >
              <Plus size={20} />
              Add New {filterType === 'income' ? 'Income' : 'Expense'} Category
            </button>
          )}

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Existing Categories</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setFilterType('expense')}
                  className={cn("text-[8px] font-bold uppercase px-2 py-1 rounded", filterType === 'expense' ? "bg-primary text-background-dark" : "bg-surface-high text-text-muted")}
                >
                  Expenses
                </button>
                <button 
                  onClick={() => setFilterType('income')}
                  className={cn("text-[8px] font-bold uppercase px-2 py-1 rounded", filterType === 'income' ? "bg-emerald-500 text-background-dark" : "bg-surface-high text-text-muted")}
                >
                  Income
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {localBudget.filter(cat => cat.type === filterType).map(cat => (
                <div key={cat.id} className="bg-surface-highest/10 p-4 rounded-xl flex items-center justify-between border border-surface-highest/5">
                  <div className="flex items-center gap-3">
                    <div className="size-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                      {React.createElement(ICONS.find(i => i.name === cat.icon)?.icon || Globe, { size: 20 })}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{cat.name}</p>
                      <p className="text-[10px] text-text-muted font-bold uppercase tracking-tight">
                        {cat.type === 'expense' && `${cat.currency === 'USD' ? '$' : 'COL$'}${cat.budgeted.toLocaleString()} • `}
                        {cat.currency} • {cat.type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setEditingCategory(cat)}
                      className="p-2 text-text-muted hover:text-primary transition-colors"
                    >
                      <Save size={18} />
                    </button>
                    <button 
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-2 text-text-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-top border-surface-highest/10 flex gap-4">
          <button 
            onClick={handleFinalSave}
            className="flex-1 bg-primary text-background-dark font-bold py-3 rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all uppercase tracking-widest text-xs"
          >
            Save All Changes
          </button>
          <button 
            onClick={onClose}
            className="px-6 py-3 border border-surface-highest/30 rounded-xl font-bold text-text-muted hover:text-white transition-all uppercase tracking-widest text-xs"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
