import React, { useState, useEffect } from 'react';
import { X, Save, Store, Calendar, ShoppingBasket, CreditCard, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, BudgetCategory, BankAccount } from '../types';
import { cn } from '../lib/utils';

interface TransactionEditModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedTx: Transaction) => void;
  onDelete: (id: string) => void;
  budget: BudgetCategory[];
  accounts: BankAccount[];
}

export default function TransactionEditModal({ transaction, isOpen, onClose, onSave, onDelete, budget, accounts }: TransactionEditModalProps) {
  const [formData, setFormData] = useState<Transaction | null>(null);

  useEffect(() => {
    if (transaction) {
      setFormData({ ...transaction });
    }
  }, [transaction]);

  if (!formData) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      onSave({
        ...formData,
        merchant: formData.merchant || (formData.type === 'expense' ? 'Gasto general' : 'Ingreso general')
      });
      onClose();
    }
  };

  const handleDelete = () => {
    if (formData && window.confirm('¿Estás seguro de que deseas eliminar esta transacción? Esto también revertirá el saldo de tu cuenta.')) {
      onDelete(formData.id);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-x-4 top-[10%] bottom-[10%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[400px] bg-background-dark border border-surface-highest/20 rounded-3xl z-[70] overflow-hidden flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-surface-highest/10 flex justify-between items-center bg-surface">
              <h3 className="text-sm font-bold uppercase tracking-widest text-primary font-display">Edit Transaction</h3>
              <button onClick={onClose} className="text-text-muted hover:text-on-surface transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
              <div className="space-y-4">
                {/* Type Switcher */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Transaction Type</label>
                  <div className="bg-surface-high/50 p-1 rounded-xl flex">
                    {(['expense', 'income'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          const validCats = budget.filter(cat => cat.type === type);
                          const currentCatValid = validCats.some(c => c.name === formData.category);
                          setFormData({ 
                            ...formData, 
                            type,
                            category: currentCatValid ? formData.category : (validCats[0]?.name || (type === 'expense' ? 'Other' : 'Income'))
                          });
                        }}
                        className={cn(
                          "flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                          formData.type === type 
                            ? "bg-surface text-primary shadow-sm" 
                            : "text-text-muted hover:text-on-surface"
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount & Taxes */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Total Amount</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold text-lg">$</span>
                      <input 
                        required
                        className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-10 pr-4 text-on-surface text-xl font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display" 
                        type="number" 
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Taxes</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted/50 font-bold text-lg">$</span>
                      <input 
                        className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-10 pr-4 text-on-surface text-xl font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display" 
                        type="number" 
                        step="0.01"
                        value={formData.taxes || ''}
                        onChange={(e) => setFormData({ ...formData, taxes: e.target.value ? parseFloat(e.target.value) : undefined })}
                      />
                    </div>
                  </div>
                </div>

                {/* Merchant / Source */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">
                    {formData.type === 'expense' ? 'Merchant' : 'Source / Description'}
                  </label>
                  <div className="relative">
                    <Store size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                    <input 
                      className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-4 text-on-surface font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display" 
                      type="text" 
                      value={formData.merchant || ''}
                      onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
                    />
                  </div>
                </div>

                {/* Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Date</label>
                  <div className="relative">
                    <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                    <input 
                      required
                      className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-4 text-on-surface font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all [color-scheme:dark] font-display" 
                      type="date" 
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Category</label>
                  <div className="relative">
                    <ShoppingBasket size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                    <select 
                      className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-10 text-on-surface font-bold appearance-none focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      {budget.filter(cat => cat.type === formData.type).map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                      {!budget.some(cat => cat.name === formData.category && cat.type === formData.type) && (
                        <option value={formData.category}>{formData.category}</option>
                      )}
                      <option value="Income">Income</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Payment Method</label>
                  <div className="relative">
                    <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
                    <select 
                      className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-10 text-on-surface font-bold appearance-none focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display"
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    >
                      {accounts.map(account => (
                        <option key={account.id} value={account.name}>
                          {account.name} ({account.currency})
                        </option>
                      ))}
                      {accounts.length === 0 && <option value="Cash">Cash</option>}
                    </select>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 pb-2 space-y-3">
                <button 
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-background-dark font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(19,236,91,0.2)] flex items-center justify-center gap-2 font-display uppercase tracking-widest active:scale-95"
                >
                  <Save size={20} />
                  Save Changes
                </button>
                
                <button 
                  type="button"
                  onClick={handleDelete}
                  className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold py-4 rounded-xl transition-all border border-red-500/20 flex items-center justify-center gap-2 font-display uppercase tracking-widest active:scale-95"
                >
                  <Trash2 size={18} />
                  Eliminar Transacción
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
