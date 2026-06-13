import React, { useState } from 'react';
import { LayoutDashboard, ReceiptText, History, PieChart, Wallet, ChevronLeft, Filter, Menu, X, Settings } from 'lucide-react';
import { cn } from '../lib/utils';
import { AnimatePresence, motion } from 'motion/react';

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
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-dark">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-dark/80 backdrop-blur-md border-b border-surface-highest/30">
        <div className="flex items-center px-4 pt-4 pb-2 justify-between">
          <div className="flex size-12 items-center justify-start">
            {showBack ? (
              <button className="p-2 -ml-2 text-on-surface hover:text-primary transition-colors" onClick={() => handleNavClick('summary')}>
                <ChevronLeft size={24} />
              </button>
            ) : (
              <button 
                className="p-2 -ml-2 text-on-surface hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(true)}
              >
                <Menu size={24} />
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

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-3/4 max-w-sm bg-surface-high border-r border-surface-highest/30 z-[70] shadow-2xl flex flex-col"
            >
              <div className="p-6 flex items-center justify-between border-b border-surface-highest/30">
                <h2 className="text-xl font-bold font-display text-on-surface">Menú</h2>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 text-text-muted hover:text-on-surface transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto py-4">
                <div className="flex flex-col gap-2 px-4">
                  <SidebarButton 
                    active={activeTab === 'summary'} 
                    onClick={() => handleNavClick('summary')} 
                    icon={<LayoutDashboard size={20} />} 
                    label="Resumen" 
                  />
                  <SidebarButton 
                    active={activeTab === 'monthExpenses'} 
                    onClick={() => handleNavClick('monthExpenses')} 
                    icon={<PieChart size={20} />} 
                    label="Ingresos / Gastos" 
                  />
                  <SidebarButton 
                    active={activeTab === 'transactions'} 
                    onClick={() => handleNavClick('transactions')} 
                    icon={<ReceiptText size={20} />} 
                    label="Transacciones" 
                  />
                  <SidebarButton 
                    active={activeTab === 'history'} 
                    onClick={() => handleNavClick('history')} 
                    icon={<History size={20} />} 
                    label="Historial" 
                  />
                  <SidebarButton 
                    active={activeTab === 'accountsBalances'} 
                    onClick={() => handleNavClick('accountsBalances')} 
                    icon={<Wallet size={20} />} 
                    label="Cuentas y Tarjetas" 
                  />
                </div>
                
                <div className="my-6 border-t border-surface-highest/30 mx-4"></div>
                
                <div className="flex flex-col gap-2 px-4">
                  <SidebarButton 
                    active={activeTab === 'settings'} 
                    onClick={() => handleNavClick('settings')} 
                    icon={<Settings size={20} />} 
                    label="Ajustes" 
                  />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-32">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl border-t border-surface-highest/30 px-6 pb-8 pt-3 flex justify-around items-center z-50 rounded-t-xl">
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
          label="Gastos"
        />
        <NavButton
          active={activeTab === 'transactions'}
          onClick={() => setActiveTab('transactions')}
          icon={<ReceiptText size={22} />}
          label="Trans"
        />
        <NavButton
          active={activeTab === 'accountsBalances'}
          onClick={() => setActiveTab('accountsBalances')}
          icon={<Wallet size={22} />}
          label="Cuentas"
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

function SidebarButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 w-full text-left",
        active 
          ? "bg-primary/10 text-primary font-bold" 
          : "text-text-muted hover:bg-surface-highest/50 hover:text-on-surface"
      )}
    >
      {icon}
      <span className="text-sm font-display">{label}</span>
    </button>
  );
}
