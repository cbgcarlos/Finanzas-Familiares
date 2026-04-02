import React, { useState } from 'react';
import { Settings, TrendingUp, MoreVertical, CreditCard, Plus, Trash2, X, ArrowRightLeft, Landmark as BankIcon } from 'lucide-react';
import { BankAccount } from '../types';
import { cn } from '../lib/utils';

interface AccountsViewProps {
  accounts: BankAccount[];
  onAddAccount: (account: BankAccount) => void;
  onRemoveAccount: (id: string) => void;
  onUpdateAccount: (account: BankAccount) => void;
  onTransfer: (fromId: string, toId: string, amount: number) => void;
}

export default function AccountsView({ accounts, onAddAccount, onRemoveAccount, onUpdateAccount, onTransfer }: AccountsViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [newAccount, setNewAccount] = useState<Partial<BankAccount>>({
    name: '',
    bank: '',
    balance: 0,
    type: 'checking',
    currency: 'USD',
    color: 'bg-blue-500'
  });
  const [transferData, setTransferData] = useState({
    fromId: '',
    toId: '',
    amount: 0
  });

  const handleAdd = () => {
    if (newAccount.name && newAccount.bank) {
      onAddAccount({
        ...newAccount as BankAccount,
        id: Math.random().toString(36).substr(2, 9),
        lastFour: Math.floor(1000 + Math.random() * 9000).toString(),
      });
      setShowAddModal(false);
      setNewAccount({
        name: '',
        bank: '',
        balance: 0,
        type: 'checking',
        currency: 'USD',
        color: 'bg-blue-500'
      });
    }
  };

  const totalUSD = accounts.filter(a => a.currency === 'USD').reduce((sum, a) => sum + a.balance, 0);
  const totalCOP = accounts.filter(a => a.currency === 'COP').reduce((sum, a) => sum + a.balance, 0);

  const handleTransferSubmit = () => {
    if (transferData.fromId && transferData.toId && transferData.amount > 0) {
      onTransfer(transferData.fromId, transferData.toId, transferData.amount);
      setShowTransferModal(false);
      setTransferData({ fromId: '', toId: '', amount: 0 });
    }
  };

  const handleEditSubmit = () => {
    if (editingAccount) {
      onUpdateAccount(editingAccount);
      setShowEditModal(false);
      setEditingAccount(null);
    }
  };

  return (
    <div className="px-4 py-4 space-y-6">
      {/* Total Balance Cards */}
      <div className="grid grid-cols-2 gap-4">
        <section className="rounded-xl p-4 bg-primary text-background-dark shadow-lg shadow-primary/10">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 font-display">Total USD</p>
          <p className="tracking-tight text-xl font-extrabold leading-tight font-display mt-1">${totalUSD.toLocaleString()}</p>
        </section>
        <section className="rounded-xl p-4 bg-surface-high text-on-surface border border-surface-highest/20">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 font-display">Total COP</p>
          <p className="tracking-tight text-xl font-extrabold leading-tight font-display mt-1">${totalCOP.toLocaleString()}</p>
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
          className="flex items-center justify-center gap-2 py-3 border-2 border-dashed border-emerald-500/30 rounded-xl text-emerald-500 font-bold hover:bg-emerald-500/5 transition-all text-[10px] uppercase tracking-widest"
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
            {accounts.filter(a => a.currency === 'USD').map((account) => (
              <AccountCard 
                key={account.id} 
                account={account} 
                onRemove={onRemoveAccount} 
                onEdit={(acc) => {
                  setEditingAccount(acc);
                  setShowEditModal(true);
                }}
              />
            ))}
          </div>
        </section>

        {/* COP Accounts */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-500/70 px-1">COP Accounts</h3>
          <div className="flex flex-col gap-3">
            {accounts.filter(a => a.currency === 'COP').map((account) => (
              <AccountCard 
                key={account.id} 
                account={account} 
                onRemove={onRemoveAccount} 
                onEdit={(acc) => {
                  setEditingAccount(acc);
                  setShowEditModal(true);
                }}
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
              <button onClick={() => setShowAddModal(false)} className="text-on-surface/50 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Account Name</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  placeholder="e.g. Main Checking"
                  value={newAccount.name}
                  onChange={e => setNewAccount({...newAccount, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Bank / Institution</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  placeholder="e.g. Chase Bank"
                  value={newAccount.bank}
                  onChange={e => setNewAccount({...newAccount, bank: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Currency</label>
                  <select 
                    className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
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
                    className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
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
                  type="number"
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  value={newAccount.balance}
                  onChange={e => setNewAccount({...newAccount, balance: parseFloat(e.target.value)})}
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
              <button onClick={() => setShowEditModal(false)} className="text-on-surface/50 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Account Name</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  value={editingAccount.name}
                  onChange={e => setEditingAccount({...editingAccount, name: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Bank / Institution</label>
                <input 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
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
                    type="number"
                    className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 pl-12 text-white focus:border-primary outline-none font-bold"
                    value={editingAccount.balance}
                    onChange={e => setEditingAccount({...editingAccount, balance: parseFloat(e.target.value) || 0})}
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
              <button onClick={() => setShowTransferModal(false)} className="text-on-surface/50 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">From Account (Source)</label>
                <select 
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  value={transferData.fromId}
                  onChange={e => setTransferData({...transferData, fromId: e.target.value})}
                >
                  <option value="">Select source account</option>
                  {accounts.filter(a => a.type !== 'credit').map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.currency} {acc.balance.toLocaleString()})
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
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  value={transferData.toId}
                  onChange={e => setTransferData({...transferData, toId: e.target.value})}
                >
                  <option value="">Select destination</option>
                  {accounts.filter(a => a.id !== transferData.fromId).map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.currency} {acc.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Amount to Pay / Transfer</label>
                <input 
                  type="number"
                  className="w-full bg-background-dark border border-surface-highest/30 rounded-lg p-3 text-white focus:border-primary outline-none"
                  placeholder="0.00"
                  value={transferData.amount || ''}
                  onChange={e => setTransferData({...transferData, amount: parseFloat(e.target.value) || 0})}
                />
              </div>
            </div>

            <button 
              onClick={handleTransferSubmit}
              disabled={!transferData.fromId || !transferData.toId || transferData.amount <= 0}
              className="w-full bg-emerald-500 text-background-dark font-bold py-4 rounded-xl uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AccountCard({ account, onRemove, onEdit }: { account: BankAccount, onRemove: (id: string) => void, onEdit: (acc: BankAccount) => void, key?: string }) {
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
              account.balance < 0 ? "text-red-400" : "text-white"
            )}>
              {account.currency === 'USD' ? '$' : 'COL$'}{account.balance.toLocaleString()}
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
          <div 
            className="w-20 aspect-[1.5/1] bg-cover bg-center rounded-lg border border-surface-highest/20"
            style={{ backgroundImage: `url(${account.imageUrl || `https://picsum.photos/seed/${account.id}/200/133`})` }}
          />
        </div>
      </div>

      {/* Actions Overlay */}
      {showActions && (
        <div className="absolute inset-0 bg-background-dark/90 backdrop-blur-sm flex items-center justify-center gap-4 p-4">
          <button 
            onClick={() => {
              onEdit(account);
              setShowActions(false);
            }}
            className="flex flex-col items-center gap-2 text-primary hover:scale-110 transition-transform"
          >
            <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Settings size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Edit</span>
          </button>
          <button 
            onClick={() => onRemove(account.id)}
            className="flex flex-col items-center gap-2 text-red-500 hover:scale-110 transition-transform"
          >
            <div className="size-12 rounded-full bg-red-500/10 flex items-center justify-center">
              <Trash2 size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Delete</span>
          </button>
          <button 
            onClick={() => setShowActions(false)}
            className="flex flex-col items-center gap-2 text-on-surface hover:scale-110 transition-transform"
          >
            <div className="size-12 rounded-full bg-surface-high flex items-center justify-center">
              <X size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Cancel</span>
          </button>
        </div>
      )}
    </div>
  );
}
