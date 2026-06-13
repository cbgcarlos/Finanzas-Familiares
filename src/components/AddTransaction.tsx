import React, { useRef, useEffect, useState } from 'react';
import { Loader2, Receipt, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import { GoogleGenAI } from "@google/genai";
import { Transaction, BankAccount, BudgetCategory } from '../types';

interface AddTransactionProps {
    onCancel: () => void;
    onAdd: (transaction: Transaction) => void;
    accounts: BankAccount[];
    budget: BudgetCategory[];
    defaultCurrency: 'USD' | 'COP';
}

export default function AddTransaction({ onCancel, onAdd, accounts, budget, defaultCurrency }: AddTransactionProps) {
    const [type, setType] = useState<'expense' | 'income'>('expense');
    const [currency, setCurrency] = useState<'USD' | 'COP'>(defaultCurrency);
    const [amount, setAmount] = useState('');
    const [taxes, setTaxes] = useState('');
    const [merchant, setMerchant] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const [category, setCategory] = useState(() => {
        const firstCat = budget.find(cat => cat.type === 'expense');
        return firstCat?.name || 'Other';
    });

    const [paymentMethod, setPaymentMethod] = useState(() => {
        return accounts[0]?.name || 'Cash';
    });

    const [isExtracting, setIsExtracting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const selectedAccount = accounts.find(acc => acc.name === paymentMethod);
        if (selectedAccount) {
            setCurrency(selectedAccount.currency);
        }
    }, [paymentMethod, accounts]);

    useEffect(() => {
        const validCats = budget.filter(cat => cat.type === type);
        if (validCats.length > 0 && !validCats.some(c => c.name === category)) {
            setCategory(validCats[0].name);
        } else if (validCats.length === 0 && category !== 'Other' && category !== 'Income') {
            setCategory(type === 'expense' ? 'Other' : 'Income');
        }
    }, [type, budget, category]);

    const handleSave = () => {
        const selectedAccount = accounts.find(acc => acc.name === paymentMethod);
        if (amount) {
            if (selectedAccount && selectedAccount.currency !== currency) {
                alert(`La cuenta seleccionada usa ${selectedAccount.currency}. Por favor, cambia la moneda.`);
                return;
            }
            onAdd({
                id: crypto.randomUUID(),
                merchant: merchant || (type === 'expense' ? 'Gasto general' : 'Ingreso general'),
                amount: parseFloat(amount),
                currency,
                taxes: taxes ? parseFloat(taxes) : undefined,
                date,
                category,
                bankAccountId: selectedAccount?.id,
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

            // Blindaje TypeScript para las variables de entorno
            const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || (process as any).env?.GEMINI_API_KEY || "";
            const ai = new GoogleGenAI({ apiKey });

            const response = await ai.models.generateContent({
                model: "gemini-1.5-flash",
                contents: [{ parts: [{ text: "Extract JSON: {merchant, total, taxes}" }, { inlineData: { data: base64, mimeType: file.type } }] }]
            });

            const responseText = response.text || '{}';
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            const jsonString = jsonMatch ? jsonMatch[0] : '{}';
            const result = JSON.parse(jsonString);

            if (result.merchant) setMerchant(result.merchant);
            if (result.total) setAmount(result.total.toString());
            if (result.taxes !== undefined) setTaxes(result.taxes.toString());
        } catch (error: any) { // Blindaje TypeScript para el manejo de errores
            console.error("Error procesando recibo:", error);
        } finally {
            setIsExtracting(false);
        }
    };

    const filteredCategories = budget.filter(cat => cat.type === type);

    return (
        <div className="px-4 py-4 space-y-6">
            <div className="flex p-1 bg-surface rounded-2xl border border-white/5">
                <button onClick={() => setType('expense')} className={cn("flex-1 py-3 rounded-xl text-sm tracking-wide font-bold", type === 'expense' ? "bg-primary text-black" : "text-gray-400")}>EXPENSE</button>
                <button onClick={() => setType('income')} className={cn("flex-1 py-3 rounded-xl text-sm tracking-wide font-bold", type === 'income' ? "bg-success text-black" : "text-gray-400")}>INCOME</button>
            </div>

            <div className="flex gap-4">
                <button onClick={() => setCurrency('USD')} className={cn("flex-1 py-2 rounded-lg border text-xs", currency === 'USD' ? "border-primary text-primary" : "border-white/10")}>USD</button>
                <button onClick={() => setCurrency('COP')} className={cn("flex-1 py-2 rounded-lg border text-xs", currency === 'COP' ? "border-success text-success" : "border-white/10")}>COP</button>
            </div>

            <div className="space-y-4">
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                <button onClick={() => fileInputRef.current?.click()} disabled={isExtracting} className="w-full py-4 border-2 border-dashed border-white/10 rounded-2xl text-primary flex items-center justify-center gap-2">
                    {isExtracting ? <Loader2 className="animate-spin" /> : <Receipt size={20} />}
                    <span className="text-xs font-bold uppercase">Scan Receipt</span>
                </button>
            </div>

            <div className="space-y-4 pb-10">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1">Amount</label>
                        <input className="w-full bg-surface border border-surface-highest/20 rounded-xl py-4 px-4 text-on-surface font-bold placeholder:text-text-muted/50 focus:outline-none focus:border-primary/50 transition-colors" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1">Taxes</label>
                        <input className="w-full bg-surface border border-surface-highest/20 rounded-xl py-4 px-4 text-on-surface font-bold placeholder:text-text-muted/50 focus:outline-none focus:border-primary/50 transition-colors" type="number" placeholder="0.00" value={taxes} onChange={e => setTaxes(e.target.value)} />
                    </div>
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1">Merchant / Description</label>
                    <input className="w-full bg-surface border border-surface-highest/20 rounded-xl py-3 px-4 text-on-surface font-bold placeholder:text-text-muted/50 focus:outline-none focus:border-primary/50 transition-colors" type="text" placeholder="Where did you spend?" value={merchant} onChange={e => setMerchant(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1">Date</label>
                    <input className="w-full bg-surface border border-surface-highest/20 rounded-xl py-3 px-4 text-on-surface font-bold placeholder:text-text-muted/50 focus:outline-none focus:border-primary/50 transition-colors" type="date" value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1">Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-surface border border-surface-highest/20 rounded-xl py-3 px-4 text-on-surface font-bold focus:outline-none focus:border-primary/50 transition-colors appearance-none">
                        {filteredCategories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                    </select>
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-1">Payment Method / Account</label>
                    <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full bg-surface border border-surface-highest/20 rounded-xl py-3 px-4 text-on-surface font-bold focus:outline-none focus:border-primary/50 transition-colors appearance-none">
                        {accounts.map(acc => <option key={acc.id} value={acc.name}>{acc.name} ({acc.currency})</option>)}
                    </select>
                </div>
                <button onClick={handleSave} className="w-full bg-primary text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest">
                    <Save size={20} /> SAVE
                </button>
            </div>
        </div>
    );
}