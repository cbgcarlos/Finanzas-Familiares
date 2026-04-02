import React from 'react';
import { LayoutDashboard, ReceiptText, History, PieChart, Wallet, ChevronLeft, Filter } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export default function Layout({
  children,
  activeTab,
  setActiveTab,
  title,
  subtitle,
  showBack,
  rightAction
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background-dark">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-dark/80 backdrop-blur-md border-b border-surface-highest/30">
        <div className="flex items-center px-4 pt-4 pb-2 justify-between">
          <div className="flex size-12 items-center justify-start">
            {showBack && (
              <button className="p-2 -ml-2 text-on-surface hover:text-primary transition-colors">
                <ChevronLeft size={24} />
              </button>
            )}
          </div>
          <div className="flex flex-col items-center text-center">
            <h2 className="text-lg font-bold leading-tight tracking-tight font-display">{title}</h2>
            {subtitle && (
              <p className="text-[10px] uppercase tracking-widest text-primary/70 font-bold font-display">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex size-12 items-center justify-end">
            {rightAction || (
              <button className="p-2 -mr-2 text-on-surface hover:text-primary transition-colors">
                <Filter size={20} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-32">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-surface-highest/30 px-2 pb-8 pt-3 flex justify-between items-center z-50 rounded-t-xl">
        <NavButton
          active={activeTab === 'summary'}
          onClick={() => setActiveTab('summary')}
          icon={<LayoutDashboard size={22} />}
          label="Summary"
        />
        <NavButton
          active={activeTab === 'monthExpenses'}
          onClick={() => setActiveTab('monthExpenses')}
          icon={<PieChart size={22} />}
          label="Expense and Income"
        />
        <NavButton
          active={activeTab === 'transactions'}
          onClick={() => setActiveTab('transactions')}
          icon={<ReceiptText size={22} />}
          label="Trans"
        />
        <NavButton
          active={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          icon={<History size={22} />}
          label="History"
        />
        <NavButton
          active={activeTab === 'accountsBalances'}
          onClick={() => setActiveTab('accountsBalances')}
          icon={<Wallet size={22} />}
          label="Accounts"
        />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-200",
        active ? "text-primary scale-110" : "text-text-muted opacity-50 hover:opacity-100"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider font-display">{label}</span>
    </button>
  );
}
