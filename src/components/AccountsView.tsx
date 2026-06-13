import React, { useState } from 'react';
import { Settings, TrendingUp, MoreVertical, CreditCard, Plus, Trash2, X, ArrowRightLeft, Landmark as BankIcon, ChevronUp, ChevronDown } from 'lucide-react';
import { BankAccount } from '../types';
import { cn, fmt } from '../lib/utils';

interface AccountsViewProps {
  accounts: BankAccount[];
  onAddAccount: (account: BankAccount) => void;
  onRemoveAccount: (id: string) => void;
  onUpdateAccount: (account: BankAccount) => void;
  onTransfer: (fromId: string, toId: string, amount: number) => void;
  onReorderAccount: (accountId: string, direction: 'up' | 'down') => void;
  defaultCurrency: 'USD' | 'COP';
}

export default function AccountsView({ accounts, onAddAccount, onRemoveAccount, onUpdateAccount, onTransfer, onReorderAccount, defaultCurrency }: AccountsViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [newAccount, setNewAccount] = useState<Partial<BankAccount>>({
    name: '',
    bank: '',
    balance: 0,
    type: 'checking',
    currency: defaultCurrency,
    color: 'bg-blue-500'
  });
  const [transferData, setTransferData] = useState({
    fromId: '',
    toId: '',
    amount: 0
  });

  const handleAdd = () => {
    if (newAccount.name && newAccount.bank) {
      const parsedBalance = parseFloat(newAccount.balance as unknown as string) || 0;
      onAddAccount({
        ...newAccount as BankAccount,
        balance: newAccount.type === 'credit' ? -Math.abs(parsedBalance) : parsedBalance,
        id: crypto.randomUUID(),
        lastFour: Math.floor(1000 + Math.random() * 9000).toString(),
      });
      setShowAddModal(false);
      setNewAccount({
        name: '',
        bank: '',
        balance: 0,
        type: 'checking',
        currency: defaultCurrency,
        color: 'bg-blue-500'
      });
    }
  };

  const usdAccounts = accounts.filter(a => a.currency === 'USD');
  const copAccounts = accounts.filter(a => a.currency === 'COP');

  const usdLiquidity = usdAccounts.filter(a => a.balance > 0).reduce((sum, a) => sum + a.balance, 0);
  const usdDebt = Math.abs(usdAccounts.filter(a => a.balance < 0).reduce((sum, a) => sum + a.balance, 0));

  const copLiquidity = copAccounts.filter(a => a.balance > 0).reduce((sum, a) => sum + a.balance, 0);
  const copDebt = Math.abs(copAccounts.filter(a => a.balance < 0).reduce((sum, a) => sum + a.balance, 0));

  const handleTransferSubmit = () => {
    if (transferData.fromId && transferData.toId && transferData.amount > 0) {
      onTransfer(transferData.fromId, transferData.toId, transferData.amount);
      setShowTransferModal(false);
      setTransferData({ fromId: '', toId: '', amount: 0 });
    }
  };

  const handleEditSubmit = () => {
    if (editingAccount) {
      const parsedBalance = parseFloat(editingAccount.balance as unknown as string) || 0;
      onUpdateAccount({
        ...editingAccount,
        balance: editingAccount.type === 'credit' ? -Math.abs(parsedBalance) : parsedBalance
      });
      setShowEditModal(false);
      setEditingAccount(null);
    }
  };

  return (
    <div className="px-4 py-4 space-y-6">
      {/* Total Balance Cards */}
      <div className="grid grid-cols-2 gap-4">
        <section className="rounded-xl p-4 bg-primary text-background-dark shadow-lg shadow-primary/10">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 font-display">Liquidez USD</p>
          <p className="tracking-tight text-base md:text-lg font-extrabold leading-tight font-display mt-1">${fmt(usdLiquidity)}</p>
        </section>
        <section className="rounded-xl p-4 bg-surface-high text-on-surface border border-surface-highest/20">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 font-display">Liquidez COP</p>
          <p className="tracking-tight text-base md:text-lg font-extrabold leading-tight font-display mt-1">COL${fmt(copLiquidity)}</p>
        </section>
      </div>

      {/* Debt Balance Cards */}
      <div className="grid grid-cols-2 gap-4">
        <section className="rounded-xl p-4 bg-red-500/10 text-red-500 border border-red-500/20 shadow-lg shadow-red-500/5">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 font-display">Deuda USD</p>
          <p className="tracking-tight text-base md:text-lg font-extrabold leading-tight font-display mt-1">${fmt(usdDebt)}</p>
        </section>
        <section className="rounded-xl p-4 bg-red-500/10 text-red-500 border border-red-500/20 shadow-lg shadow-red-500/5">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 font-display">Deuda COP</p>
          <p className="tracking-tight text-base md:text-lg font-extrabold leading-tight font-display mt-1">COL${fmt(copDebt)}</p>
        </section>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 py-3 border-2 border-dashed border-surface-highest/30 rounded-xl text-primary font-bold hover:bg-primary/5 transition-all text-[10px] uppercase tracking-widest"
        >
          <Plus size={16} />
          Add Account
        </button>
        <button 
          onClick={() => setShowTransferModal(true)}
          className="flex items-center justify-center gap-2 py-3 border-2 border-dashed border-success/30 rounded-xl text-success font-bold hover:bg-success/5 transition-all text-[10px] uppercase tracking-widest"
        >
          <ArrowRightLeft size={16} />
          Pay Card / Transfer
        </button>
      </div>

      {/* Accounts List */}
      <div className="space-y-8">
        {/* USD Accounts */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-primary/70 px-1">USD Accounts</h3>
          <div className="flex flex-col gap-3">
            {accounts.filter(a => a.currency === 'USD')
              .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
              .map((account) => (
              <AccountCard 
                key={account.id} 
                account={account} 
                onRemove={onRemoveAccount} 
                onEdit={(acc) => {
                  setEditingAccount(acc);
                  setShowEditModal(true);
                }}
                onReorder={onReorderAccount}
              />
            ))}
          </div>
        </section>

        {/* COP Accounts */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-success/70 px-1">COP Accounts</h3>
          <div className="flex flex-col gap-3">
            {accounts.filter(a => a.currency === 'COP')
              .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
              .map((account) => (
              <AccountCard 
                key={account.id} 
                account={account} 
                onRemove={onRemoveAccount} 
                onEdit={(acc) => {
                  setEditingAccount(acc);
                  setShowEditModal(true);
                }}
                onReorder={onReorderAccount}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl p-6 border border-surface-highest/30 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold font-display">Add Account</h3>
              <button onClick={() => setShowAddModal(false)} className="text-on-surface/50 hover:text-on-surface">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Account Name</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  placeholder="e.g. Main Checking"
                  value={newAccount.name}
                  onChange={e => setNewAccount({...newAccount, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Bank / Institution</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  placeholder="e.g. Chase Bank"
                  value={newAccount.bank}
                  onChange={e => setNewAccount({...newAccount, bank: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Currency</label>
                  <select 
                    className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                    value={newAccount.currency}
                    onChange={e => setNewAccount({...newAccount, currency: e.target.value as 'USD' | 'COP'})}
                  >
                    <option value="USD">USD</option>
                    <option value="COP">Peso (COP)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Type</label>
                  <select 
                    className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                    value={newAccount.type}
                    onChange={e => setNewAccount({...newAccount, type: e.target.value as any})}
                  >
                    <option value="checking">Checking</option>
                    <option value="savings">Savings</option>
                    <option value="credit">Credit Card</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Initial Balance</label>
                <input 
                  type="number" step="any"
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  value={newAccount.balance}
                  onChange={e => setNewAccount({...newAccount, balance: e.target.value as unknown as number})}
                />
              </div>
            </div>

            <button 
              onClick={handleAdd}
              className="w-full bg-primary text-background-dark font-bold py-4 rounded-xl uppercase tracking-widest"
            >
              Confirm Account
            </button>
          </div>
        </div>
      )}

      {/* Edit Account Modal */}
      {showEditModal && editingAccount && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl p-6 border border-surface-highest/30 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold font-display">Edit Account</h3>
              <button onClick={() => setShowEditModal(false)} className="text-on-surface/50 hover:text-on-surface">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Account Name</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  value={editingAccount.name}
                  onChange={e => setEditingAccount({...editingAccount, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Bank / Institution</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  value={editingAccount.bank}
                  onChange={e => setEditingAccount({...editingAccount, bank: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Current Balance</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-bold">
                    {editingAccount.currency === 'USD' ? '$' : 'COL$'}
                  </span>
                  <input 
                    type="number" step="any"
                    className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 pl-12 text-on-surface focus:border-primary outline-none font-bold"
                    value={editingAccount.balance}
                    onChange={e => setEditingAccount({...editingAccount, balance: e.target.value as unknown as number})}
                  />
                </div>
                <p className="text-[9px] text-text-muted mt-1 italic">
                  * Note: Use negative values for credit card debt.
                </p>
              </div>
            </div>

            <button 
              onClick={handleEditSubmit}
              className="w-full bg-primary text-background-dark font-bold py-4 rounded-xl uppercase tracking-widest"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Transfer / Pay Card Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md rounded-2xl p-6 border border-surface-highest/30 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold font-display">Transfer / Pay Card</h3>
              <button onClick={() => setShowTransferModal(false)} className="text-on-surface/50 hover:text-on-surface">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">From Account (Source)</label>
                <select 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  value={transferData.fromId}
                  onChange={e => setTransferData({...transferData, fromId: e.target.value})}
                >
                  <option value="">Select source account</option>
                  {accounts.filter(a => a.type !== 'credit').map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.currency} {fmt(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center py-1">
                <div className="size-8 rounded-full bg-surface-highest/20 flex items-center justify-center text-text-muted">
                  <ArrowRightLeft size={16} className="rotate-90" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">To Account / Credit Card</label>
                <select 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  value={transferData.toId}
                  onChange={e => setTransferData({...transferData, toId: e.target.value})}
                >
                  <option value="">Select destination</option>
                  {accounts.filter(a => a.id !== transferData.fromId).map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.currency} {fmt(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Amount to Pay / Transfer</label>
                <input 
                  type="number"
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-on-surface focus:border-primary outline-none"
                  placeholder="0.00"
                  value={transferData.amount || ''}
                  onChange={e => setTransferData({...transferData, amount: parseFloat(e.target.value) || 0})}
                />
              </div>
            </div>

            <button 
              onClick={handleTransferSubmit}
              disabled={!transferData.fromId || !transferData.toId || transferData.amount <= 0}
              className="w-full bg-success text-background-dark font-bold py-4 rounded-xl uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AccountCard({ account, onRemove, onEdit, onReorder }: { account: BankAccount, onRemove: (id: string) => void, onEdit: (acc: BankAccount) => void, onReorder: (accountId: string, direction: 'up' | 'down') => void, key?: string }) {
  const [showActions, setShowActions] = useState(false);

  return (
    <div className="relative group overflow-hidden rounded-xl bg-surface p-4 border border-surface-highest/10 transition-all hover:border-primary/30">
      <div className="flex items-stretch justify-between gap-4">
        <div className="flex flex-col justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className={cn("size-6 rounded flex items-center justify-center text-[10px] text-white font-bold", account.color)}>
                {account.name[0]}
              </div>
              <p className="text-base font-bold leading-tight font-display">{account.name}</p>
            </div>
            <p className="text-text-muted text-[10px] font-normal leading-normal font-display uppercase tracking-widest">
              {account.bank} • **** {account.lastFour}
            </p>
          </div>
          <div className="mt-4">
            <p className={cn(
              "text-xl font-bold leading-tight font-display",
              account.balance < 0 ? "text-red-400" : "text-on-surface"
            )}>
              {account.balance < 0 ? '- ' : ''}{account.currency === 'USD' ? '$' : 'COL$'}{fmt(Math.abs(account.balance))}
              <span className="ml-1 text-[10px] text-text-muted">{account.currency}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between items-end">
          <button 
            onClick={() => setShowActions(!showActions)}
            className="flex size-8 items-center justify-center rounded-lg bg-surface-high text-on-surface hover:bg-surface-highest transition-colors"
          >
            <MoreVertical size={18} />
          </button>
          
          <img 
            src={account.imageUrl || getBankLogoUrl(account.bank, account.id, account.currency)}
            alt={account.bank}
            className="w-20 aspect-[1.5/1] object-contain rounded-lg border border-surface-highest/20 bg-white/5 p-1"
            onError={(e) => {
              // Fallback to random image if bank logo fails
              (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${account.id}/200/133`;
            }}
          />
        </div>
      </div>

      {/* Actions Overlay */}
      {showActions && (
        <div className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm flex items-center justify-center gap-3 p-4">
          {/* Move Up */}
          <button 
            onClick={() => { onReorder(account.id, 'up'); setShowActions(false); }}
            className="flex flex-col items-center gap-2 text-on-surface/70 hover:text-white hover:scale-110 transition-transform"
          >
            <div className="size-11 rounded-full bg-surface-high flex items-center justify-center">
              <ChevronUp size={20} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest">Up</span>
          </button>
          {/* Move Down */}
          <button 
            onClick={() => { onReorder(account.id, 'down'); setShowActions(false); }}
            className="flex flex-col items-center gap-2 text-on-surface/70 hover:text-white hover:scale-110 transition-transform"
          >
            <div className="size-11 rounded-full bg-surface-high flex items-center justify-center">
              <ChevronDown size={20} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest">Down</span>
          </button>
          {/* Edit */}
          <button 
            onClick={() => { onEdit(account); setShowActions(false); }}
            className="flex flex-col items-center gap-2 text-primary hover:scale-110 transition-transform"
          >
            <div className="size-11 rounded-full bg-primary/10 flex items-center justify-center">
              <Settings size={20} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest">Edit</span>
          </button>
          {/* Delete */}
          <button 
            onClick={() => onRemove(account.id)}
            className="flex flex-col items-center gap-2 text-red-500 hover:scale-110 transition-transform"
          >
            <div className="size-11 rounded-full bg-red-500/10 flex items-center justify-center">
              <Trash2 size={20} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest">Delete</span>
          </button>
          {/* Cancel */}
          <button 
            onClick={() => setShowActions(false)}
            className="flex flex-col items-center gap-2 text-on-surface hover:scale-110 transition-transform"
          >
            <div className="size-11 rounded-full bg-surface-high flex items-center justify-center">
              <X size={20} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest">Cancel</span>
          </button>
        </div>
      )}
    </div>
  );
}

function getBankLogoUrl(bank: string, id: string, currency: string = 'USD'): string {
  const normalized = bank.toLowerCase();
  
  const getFavicon = (domain: string) => `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${domain}&size=128`;

  if (normalized.includes('bancolombia')) return 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Logo_Bancolombia.svg/512px-Logo_Bancolombia.svg.png';
  if (normalized.includes('chase')) return getFavicon('chase.com');
  if (normalized.includes('bofa') || normalized.includes('bank of america')) return getFavicon('bankofamerica.com');
  if (normalized.includes('citi')) return getFavicon('citi.com');
  if (normalized.includes('suncoast')) return getFavicon('suncoastcreditunion.com');
  if (normalized.includes('paypal') || normalized.includes('digital')) return getFavicon('paypal.com');
  if (normalized.includes('interactive') || normalized.includes('ibkr')) return getFavicon('interactivebrokers.com');
  
  if (normalized.includes('physical') || normalized.includes('cash')) {
    if (currency === 'COP') return 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Billetes_de_Colombia_2016.JPG/640px-Billetes_de_Colombia_2016.JPG';
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Usdollar100front.jpg/640px-Usdollar100front.jpg';
  }
  
  return `https://picsum.photos/seed/${id}/200/133`;
}
