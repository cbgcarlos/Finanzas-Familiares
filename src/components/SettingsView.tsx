import React, { useState } from 'react';
import { UserSettings } from '../types';
import { motion } from 'motion/react';
import { Check, Moon, Sun, DollarSign, Users, Copy } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  group?: any;
}

export default function SettingsView({ settings, onUpdateSettings, group }: SettingsViewProps) {
  const [copied, setCopied] = useState(false);

  const themes = [
    { id: 'dark-1', name: 'Violeta Noche', type: 'dark', color1: '#8B5CF6', color2: '#0B0814' },
    { id: 'dark-2', name: 'Esmeralda Oscuro', type: 'dark', color1: '#10B981', color2: '#06120E' },
    { id: 'light-1', name: 'Violeta Claro', type: 'light', color1: '#7C3AED', color2: '#F8FAFC' },
    { id: 'light-2', name: 'Coral Claro', type: 'light', color1: '#0D9488', color2: '#F4F4F5' },
  ] as const;

  const currencies = [
    { id: 'COP', label: 'Pesos Colombianos (COP)', symbol: '$' },
    { id: 'USD', label: 'Dólares Americanos (USD)', symbol: 'US$' },
  ];

  const handleCopyCode = () => {
    if (!group?.codigo_invitacion) return;
    navigator.clipboard.writeText(group.codigo_invitacion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in pb-32">
      
      {group && group.rol === 'admin_hogar' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4 text-text-muted">
            <Users size={20} />
            <h2 className="text-sm font-bold uppercase tracking-widest font-display">Familia y Miembros</h2>
          </div>
          <div className="bg-surface p-6 rounded-2xl border border-surface-highest">
            <h3 className="text-on-surface font-bold mb-2">Código de Invitación</h3>
            <p className="text-sm text-text-muted mb-4 leading-relaxed">
              Comparte este código con los miembros de tu familia para que se unan automáticamente al registrarse.
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-background-dark py-3 px-4 rounded-xl border border-surface-highest font-mono text-center tracking-[0.2em] text-primary font-bold text-lg select-all">
                {group.codigo_invitacion || 'N/A'}
              </div>
              <button 
                onClick={handleCopyCode}
                className="bg-primary/10 text-primary p-3 rounded-xl hover:bg-primary hover:text-white transition-colors"
                title="Copiar código"
              >
                {copied ? <Check size={24} /> : <Copy size={24} />}
              </button>
            </div>
            {copied && <p className="text-primary text-xs mt-2 text-center font-bold animate-in fade-in">¡Código copiado!</p>}
          </div>
        </section>
      )}

      {/* Theme Section */}
      <section className="space-y-4 mt-8 pt-8 border-t border-surface-highest/50">
        <div className="flex items-center gap-2 mb-4 text-text-muted">
          <Moon size={20} />
          <h2 className="text-sm font-bold uppercase tracking-widest font-display">Apariencia y Tema</h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {themes.map((theme) => {
            const isActive = settings.theme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => onUpdateSettings({ theme: theme.id })}
                className={cn(
                  "relative flex flex-col items-start p-4 rounded-2xl border-2 transition-all overflow-hidden",
                  isActive 
                    ? "border-primary bg-primary/10" 
                    : "border-surface-highest bg-surface hover:border-text-muted"
                )}
              >
                <div className="flex gap-2 mb-3 w-full">
                  <div className="w-8 h-8 rounded-full border border-white/10" style={{ backgroundColor: theme.color1 }}></div>
                  <div className="w-8 h-8 rounded-full border border-black/10 -ml-4" style={{ backgroundColor: theme.color2 }}></div>
                  {isActive && (
                    <div className="ml-auto bg-primary text-white p-1 rounded-full w-6 h-6 flex items-center justify-center">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}
                </div>
                <span className={cn("text-sm font-bold", isActive ? "text-primary" : "text-on-surface")}>
                  {theme.name}
                </span>
                <span className="text-xs text-text-muted mt-1 uppercase tracking-wider font-display">
                  {theme.type === 'dark' ? 'Oscuro' : 'Claro'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Currency Section */}
      <section className="space-y-4 mt-8 pt-8 border-t border-surface-highest/50">
        <div className="flex items-center gap-2 mb-4 text-text-muted">
          <DollarSign size={20} />
          <h2 className="text-sm font-bold uppercase tracking-widest font-display">Moneda Predeterminada</h2>
        </div>
        <p className="text-sm text-text-muted mb-4 leading-relaxed">
          Esta moneda se seleccionará automáticamente al agregar nuevas transacciones, tarjetas o presupuestos.
        </p>

        <div className="space-y-3">
          {currencies.map((curr) => {
            const isActive = settings.currency === curr.id;
            return (
              <button
                key={curr.id}
                onClick={() => onUpdateSettings({ currency: curr.id as 'COP' | 'USD' })}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
                  isActive 
                    ? "border-primary bg-primary/10" 
                    : "border-surface-highest bg-surface hover:border-text-muted"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg",
                    isActive ? "bg-primary text-white" : "bg-surface-highest text-text-muted"
                  )}>
                    {curr.symbol}
                  </div>
                  <span className={cn("font-bold", isActive ? "text-on-surface" : "text-text-muted")}>
                    {curr.label}
                  </span>
                </div>
                {isActive && (
                  <Check size={20} className="text-primary" strokeWidth={3} />
                )}
              </button>
            );
          })}
        </div>
      </section>

    </div>
  );
}
