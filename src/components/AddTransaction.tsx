import React, { useRef } from 'react';
import { Camera, CheckCircle, Store, Calendar, ShoppingBasket, CreditCard, Save, X, Loader2, Receipt } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { GoogleGenAI, Type } from "@google/genai";

import { Transaction, BankAccount, BudgetCategory } from '../types';

interface AddTransactionProps {
  onCancel: () => void;
  onAdd: (transaction: Transaction) => void;
  accounts: BankAccount[];
  budget: BudgetCategory[];
}

export default function AddTransaction({ onCancel, onAdd, accounts, budget }: AddTransactionProps) {
  const [type, setType] = React.useState<'expense' | 'income'>('expense');
  const [currency, setCurrency] = React.useState<'USD' | 'COP'>('USD');
  const [amount, setAmount] = React.useState('');
  const [taxes, setTaxes] = React.useState('');
  const [merchant, setMerchant] = React.useState('');
  const [date, setDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = React.useState(budget[0]?.name || 'Groceries');
  const [paymentMethod, setPaymentMethod] = React.useState(accounts[0]?.name || '');
  const [isExtracting, setIsExtracting] = React.useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (amount && merchant) {
      onAdd({
        id: Date.now().toString(),
        merchant,
        amount: parseFloat(amount),
        taxes: taxes ? parseFloat(taxes) : undefined,
        date,
        category,
        paymentMethod,
        type
      });
      onCancel();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
      });

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: "Extract the merchant name, total amount, and taxes from this receipt. Return as JSON with keys: merchant, total, taxes. If taxes are not found, use 0. Ensure the values are numbers where appropriate." },
              { inlineData: { data: base64, mimeType: file.type } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              merchant: { type: Type.STRING },
              total: { type: Type.NUMBER },
              taxes: { type: Type.NUMBER }
            },
            required: ["merchant", "total", "taxes"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      if (result.merchant) setMerchant(result.merchant);
      if (result.total) setAmount(result.total.toString());
      if (result.taxes !== undefined) setTaxes(result.taxes.toString());
      
    } catch (error) {
      console.error("Error extracting from receipt:", error);
    } finally {
      setIsExtracting(false);
    }
  };

  const filteredCategories = budget.filter(cat => cat.type === type);

  const handleTypeChange = (newType: 'expense' | 'income') => {
    setType(newType);
    const firstCat = budget.find(cat => cat.type === newType);
    setCategory(firstCat?.name || (newType === 'income' ? 'General Income' : 'Other Expense'));
  };

  return (
    <div className="px-4 py-4 space-y-6">
      {/* Type Switcher */}
      <div className="flex p-1 bg-surface rounded-2xl border border-surface-highest/20">
        <button 
          onClick={() => handleTypeChange('expense')}
          className={cn(
            "flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all font-display",
            type === 'expense' ? "bg-primary text-background-dark shadow-lg shadow-primary/20" : "text-text-muted hover:text-white"
          )}
        >
          Expense
        </button>
        <button 
          onClick={() => handleTypeChange('income')}
          className={cn(
            "flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all font-display",
            type === 'income' ? "bg-emerald-500 text-background-dark shadow-lg shadow-emerald-500/20" : "text-text-muted hover:text-white"
          )}
        >
          Income
        </button>
      </div>

      {/* Currency Switcher */}
      <div className="flex gap-4">
        <button 
          onClick={() => setCurrency('USD')}
          className={cn(
            "flex-1 py-2 rounded-lg border text-[10px] font-bold uppercase tracking-widest transition-all",
            currency === 'USD' ? "bg-primary/10 border-primary text-primary" : "bg-surface border-surface-highest/20 text-text-muted"
          )}
        >
          USD ($)
        </button>
        <button 
          onClick={() => setCurrency('COP')}
          className={cn(
            "flex-1 py-2 rounded-lg border text-[10px] font-bold uppercase tracking-widest transition-all",
            currency === 'COP' ? "bg-emerald-500/10 border-emerald-500 text-emerald-500" : "bg-surface border-surface-highest/20 text-text-muted"
          )}
        >
          COP ($)
        </button>
      </div>

      {/* Receipt Extraction */}
      <div className="space-y-4">
        <h3 className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Receipt Scanner</h3>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isExtracting}
          className="w-full flex items-center justify-center gap-3 py-4 border-2 border-dashed border-surface-highest/30 rounded-2xl text-primary font-bold hover:bg-primary/5 transition-all group active:scale-95 disabled:opacity-50"
        >
          {isExtracting ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span className="text-xs uppercase tracking-widest">Analyzing Receipt...</span>
            </>
          ) : (
            <>
              <Receipt size={20} className="group-hover:scale-110 transition-transform" />
              <span className="text-xs uppercase tracking-widest">Scan Receipt / Invoice</span>
            </>
          )}
        </button>
      </div>

      {/* Form Fields */}
      <div className="space-y-6 pb-12">
        <div className="space-y-4">
          <h3 className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Transaction Details</h3>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Amount */}
            <div className="flex flex-col gap-1.5">
              <label className="text-text-muted text-xs font-bold uppercase tracking-wider ml-1">Total Amount</label>
              <div className="relative">
                <span className={cn("absolute left-4 top-1/2 -translate-y-1/2 font-bold text-xl", type === 'income' ? 'text-emerald-500' : 'text-primary')}>$</span>
                <input 
                  className="w-full bg-surface border-surface-highest/30 border rounded-xl py-4 pl-10 pr-4 text-white text-2xl font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display" 
                  type="number" 
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                />
              </div>
            </div>

            {/* Taxes */}
            <div className="flex flex-col gap-1.5">
              <label className="text-text-muted text-xs font-bold uppercase tracking-wider ml-1">Taxes</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-xl text-text-muted/50">$</span>
                <input 
                  className="w-full bg-surface border-surface-highest/30 border rounded-xl py-4 pl-10 pr-4 text-white text-2xl font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display" 
                  type="number" 
                  placeholder="0.00"
                  value={taxes}
                  onChange={e => setTaxes(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Merchant / Source */}
          <div className="flex flex-col gap-1.5">
            <label className="text-text-muted text-xs font-bold uppercase tracking-wider ml-1">
              {type === 'expense' ? 'Merchant' : 'Source / Description'}
            </label>
            <div className="relative">
              <Store size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
              <input 
                className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-4 text-white font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display" 
                type="text" 
                placeholder={type === 'expense' ? "e.g. Whole Foods" : "e.g. Monthly Salary"}
                value={merchant}
                onChange={e => setMerchant(e.target.value)}
              />
            </div>
          </div>

          {/* Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-text-muted text-xs font-bold uppercase tracking-wider ml-1">Date</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
              <input 
                className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-4 text-white font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all [color-scheme:dark] font-display" 
                type="date" 
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Classification */}
        <div className="space-y-4">
          <h3 className="text-text-muted text-[10px] font-bold uppercase tracking-widest ml-1">Classification</h3>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-text-muted text-xs font-bold uppercase tracking-wider ml-1">Category</label>
            <div className="relative">
              <ShoppingBasket size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
              <select 
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-10 text-white font-bold appearance-none focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display"
              >
                {filteredCategories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
                {type === 'income' ? (
                  <option value="Income">General Income</option>
                ) : (
                  <option value="Other">Other Expense</option>
                )}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-text-muted text-xs font-bold uppercase tracking-wider ml-1">Payment Method</label>
            <div className="relative">
              <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" />
              <select 
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value)}
                className="w-full bg-surface border-surface-highest/30 border rounded-xl py-3 pl-12 pr-10 text-white font-bold appearance-none focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-display"
              >
                {accounts.map(account => (
                  <option key={account.id} value={account.name}>
                    {account.name} ({account.currency})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Save Action */}
        <div className="pt-4">
          <button 
            onClick={handleSave}
            className="w-full bg-primary hover:bg-primary/90 text-background-dark font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(19,236,91,0.2)] flex items-center justify-center gap-2 font-display uppercase tracking-widest active:scale-95"
          >
            <Save size={20} />
            Save Transaction
          </button>
        </div>
      </div>
    </div>
  );
}
