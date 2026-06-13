import React, { useMemo, useState } from 'react';
import { TrendingUp, BarChart3, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { Transaction } from '../types';

interface HistoryViewProps {
  transactions: Transaction[];
}

export default function HistoryView({ transactions }: HistoryViewProps) {
  // Extraer todos los años únicos de las transacciones (orden descendente)
  const years = useMemo(() => {
    const y = Array.from(new Set(transactions.map(t => new Date(t.date).getUTCFullYear())));
    if (y.length === 0) return [new Date().getUTCFullYear()];
    return y.sort((a, b) => b - a);
  }, [transactions]);

  const [selectedYear, setSelectedYear] = useState(years[0]);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const downloadCSV = (txs: Transaction[], filename: string) => {
    const headers = ['Fecha', 'Comercio', 'Categoría', 'Tipo', 'Monto', 'Moneda', 'Notas'];
    const rows = txs.map(tx => {
      const typeStr = tx.type === 'income' ? 'Ingreso' : 'Gasto';
      const amountStr = tx.amount.toFixed(2);
      const merchant = `"${(tx.merchant || '').replace(/"/g, '""')}"`;
      const category = `"${(tx.category || '').replace(/"/g, '""')}"`;
      const notes = `"${(tx.notes || '').replace(/"/g, '""')}"`;
      const date = new Date(tx.date).toLocaleDateString('es-ES', { timeZone: 'UTC' });
      return [date, merchant, category, typeStr, amountStr, tx.currency, notes].join(',');
    });
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Mantener el año seleccionado válido
  React.useEffect(() => {
    if (!years.includes(selectedYear) && years.length > 0) {
      setSelectedYear(years[0]);
    }
  }, [years, selectedYear]);

  // Agregar datos mensuales para el año seleccionado
  const { monthlyData, yearlyTotals, chartDataSpent, chartDataIncome } = useMemo(() => {
    const yearTxs = transactions.filter(t => 
      new Date(t.date).getUTCFullYear() === selectedYear &&
      t.category !== 'Transferencia' &&
      t.category !== 'Pago Tarjeta'
    );
    const monthsMap = new Map<number, { monthName: string, income: number, spent: number }>();
    
    for (const tx of yearTxs) {
      const d = new Date(tx.date);
      const m = d.getUTCMonth();
      // Formato "Nombre del Mes Año", en español para coincidir con la app
      const monthName = d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      // Capitalizar primera letra
      const capitalizedName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

      if (!monthsMap.has(m)) {
        monthsMap.set(m, { monthName: capitalizedName, income: 0, spent: 0 });
      }
      const existing = monthsMap.get(m)!;
      if (tx.type === 'income') {
        existing.income += tx.amount;
      } else {
        existing.spent += tx.amount;
      }
    }
    
    // Ordenar reverso (meses más recientes primero) para los recuadros
    const sortedMonthsMapEntry = Array.from(monthsMap.entries()).sort((a, b) => b[0] - a[0]);
    
    const monthlyDataArray = sortedMonthsMapEntry.map(([m, data]) => ({
      month: data.monthName,
      income: data.income,
      spent: data.spent,
      surplus: data.income - data.spent,
      monthIndex: m
    }));

    // Totales del año
    const totals = monthlyDataArray.reduce((acc, m) => {
      acc.income += m.income;
      acc.spent += m.spent;
      acc.surplus += m.surplus;
      return acc;
    }, { income: 0, spent: 0, surplus: 0 });

    // Mini Chart (12 meses, izquierda a derecha Enero a Diciembre)
    const maxSpent = Math.max(...Array.from(monthsMap.values()).map(m => m.spent), 1);
    const maxIncome = Math.max(...Array.from(monthsMap.values()).map(m => m.income), 1);
    
    const chartDataSpent = Array.from({ length: 12 }, (_, i) => {
      const mData = monthsMap.get(i);
      if (!mData) return 5;
      const val = (mData.spent / maxSpent) * 100;
      return val < 5 ? 5 : val;
    });

    const chartDataIncome = Array.from({ length: 12 }, (_, i) => {
      const mData = monthsMap.get(i);
      if (!mData) return 5;
      const val = (mData.income / maxIncome) * 100;
      return val < 5 ? 5 : val;
    });

    return { 
      monthlyData: monthlyDataArray, 
      yearlyTotals: totals,
      chartDataSpent,
      chartDataIncome
    };
  }, [transactions, selectedYear]);

  return (
    <div className="px-4 py-4 space-y-8">
      {/* Year Selector */}
      <div className="flex gap-4 overflow-x-auto no-scrollbar py-2">
        {years.map((year) => (
          <button
            key={year}
            onClick={() => setSelectedYear(year)}
            className={cn(
              "px-6 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all",
              selectedYear === year 
                ? "bg-primary text-background-dark shadow-lg shadow-primary/20" 
                : "bg-surface-high text-text-muted hover:bg-surface-highest"
            )}
          >
            {year}
          </button>
        ))}
      </div>

      {/* Yearly Consolidated Card */}
      <section className="rounded-2xl p-6 bg-surface border border-surface-highest/20 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 blur-3xl rounded-full"></div>
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div>
            <p className="text-text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-1 font-display">Resumen Anual</p>
            <h3 className="text-3xl font-extrabold tracking-tight font-display">${yearlyTotals.spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className={cn(
              "text-[10px] font-bold flex items-center gap-1 mt-1 font-display",
              yearlyTotals.surplus >= 0 ? "text-primary" : "text-red-400"
            )}>
              <TrendingUp size={12} className={yearlyTotals.surplus < 0 ? "rotate-180" : ""} />
              {yearlyTotals.surplus >= 0 ? "+" : "-"}${Math.abs(yearlyTotals.surplus).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BALANCE NETO
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                const yearTxs = transactions.filter(t => 
                  new Date(t.date).getUTCFullYear() === selectedYear &&
                  t.category !== 'Transferencia' &&
                  t.category !== 'Pago Tarjeta'
                );
                downloadCSV(yearTxs, `Finanzas_${selectedYear}`);
              }}
              className="size-10 rounded-full bg-surface-high flex items-center justify-center text-text-muted hover:bg-surface-highest transition-colors cursor-pointer"
              title="Descargar CSV del Año"
            >
              <Download size={18} />
            </button>
            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <BarChart3 size={20} />
            </div>
          </div>
        </div>

        {/* Two Mini Charts: Income and Spending */}
        <div className="space-y-4 relative z-10 mt-6">
          {/* Income Chart */}
          <div>
            <p className="text-[9px] text-text-muted font-bold uppercase tracking-widest font-display mb-2">Ingresos</p>
            <div className="flex items-end gap-1.5 h-12 w-full">
              {chartDataIncome.map((height, i) => (
                <motion.div
                  key={`inc-${i}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  className={cn(
                    "flex-1 rounded-t-sm",
                    height === 100 && React.useMemo(() => Math.max(...chartDataIncome), [chartDataIncome]) > 5 
                      ? "bg-success shadow-[0_0_10px_rgba(52,211,153,0.4)]" 
                      : "bg-success/20"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Spending Chart */}
          <div>
            <p className="text-[9px] text-text-muted font-bold uppercase tracking-widest font-display mb-2">Gastos</p>
            <div className="flex items-end gap-1.5 h-12 w-full">
              {chartDataSpent.map((height, i) => (
                <motion.div
                  key={`exp-${i}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  className={cn(
                    "flex-1 rounded-t-sm",
                    height === 100 && React.useMemo(() => Math.max(...chartDataSpent), [chartDataSpent]) > 5 
                      ? "bg-primary shadow-[0_0_10px_rgba(139,92,246,0.4)]" 
                      : "bg-primary/20"
                  )}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2 text-[9px] text-text-muted font-bold uppercase tracking-widest font-display">
              <span>Ene</span>
              <span>Jun</span>
              <span>Dic</span>
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Summaries */}
      <section className="space-y-4">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted px-1">Resumen Mensual</h4>
        <div className="flex flex-col gap-4">
          {monthlyData.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-sm font-bold opacity-50 border border-dashed border-surface-highest/20 rounded-xl">
              No hay registros para este año
            </div>
          ) : (
            monthlyData.map((item, index) => {
              const monthTxs = transactions.filter(t => 
                new Date(t.date).getUTCFullYear() === selectedYear &&
                new Date(t.date).getUTCMonth() === item.monthIndex &&
                t.category !== 'Transferencia' &&
                t.category !== 'Pago Tarjeta'
              ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

              const isExpanded = expandedMonth === item.monthIndex;

              return (
                <div 
                  key={item.month} 
                  onClick={() => {
                    setExpandedMonth(isExpanded ? null : item.monthIndex);
                    setExpandedCategory(null);
                  }}
                  className={cn(
                    "bg-surface rounded-xl p-4 border flex flex-col gap-4 transition-all cursor-pointer",
                    isExpanded ? "border-primary shadow-lg shadow-primary/10" : "border-surface-highest/10 hover:border-primary/20",
                    index > 2 && !isExpanded && "opacity-80"
                  )}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-lg font-display">{item.month}</p>
                      {isExpanded ? <ChevronUp size={16} className="text-primary" /> : <ChevronDown size={16} className="text-text-muted" />}
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadCSV(monthTxs, `Finanzas_${item.month}_${selectedYear}`);
                        }}
                        className="p-1.5 rounded-full bg-surface-high text-text-muted hover:bg-surface-highest hover:text-on-surface transition-colors cursor-pointer"
                        title={`Descargar CSV de ${item.month}`}
                      >
                        <Download size={14} />
                      </button>
                      <span className={cn(
                        "font-bold text-xs px-3 py-1 rounded-full",
                        item.surplus >= 0 ? "text-primary bg-primary/10" : "text-red-400 bg-red-400/10"
                      )}>
                        {item.surplus >= 0 ? `+$${item.surplus.toLocaleString()}` : `-$${Math.abs(item.surplus).toLocaleString()}`}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider font-display">Ingresos Reales</span>
                      <span className="text-sm font-bold font-display">${item.income.toLocaleString()}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider font-display">Gastos Totales</span>
                      <span className="text-sm font-bold font-display">${item.spent.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="h-[1px] bg-surface-highest/20 w-full"></div>
                  <div className="flex justify-between items-center text-[10px] font-display">
                    <span className="text-text-muted font-medium">Balance</span>
                    <span className={cn("font-bold", item.surplus >= 0 ? "text-primary" : "text-red-400")}>
                      {item.surplus >= 0 ? `+$${item.surplus.toLocaleString()} de Superávit` : `-$${Math.abs(item.surplus).toLocaleString()} de Déficit`}
                    </span>
                  </div>

                  {isExpanded && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-2 space-y-4 pt-4 border-t border-surface-highest/10"
                    >
                      {monthTxs.length === 0 ? (
                        <p className="text-xs text-text-muted text-center py-2">No hay transacciones registradas.</p>
                      ) : (
                        <div className="flex flex-col gap-4">
                          {(() => {
                            const incomesByCategory = monthTxs.filter(tx => tx.type === 'income').reduce((acc, tx) => {
                              if (!acc[tx.category]) acc[tx.category] = { amount: 0, count: 0 };
                              acc[tx.category].amount += tx.amount;
                              acc[tx.category].count += 1;
                              return acc;
                            }, {} as Record<string, {amount: number, count: number}>);
                            const sortedIncomes = Object.entries(incomesByCategory).sort((a, b) => b[1].amount - a[1].amount);

                            const expensesByCategory = monthTxs.filter(tx => tx.type === 'expense').reduce((acc, tx) => {
                              if (!acc[tx.category]) acc[tx.category] = { amount: 0, count: 0 };
                              acc[tx.category].amount += tx.amount;
                              acc[tx.category].count += 1;
                              return acc;
                            }, {} as Record<string, {amount: number, count: number}>);
                            const sortedExpenses = Object.entries(expensesByCategory).sort((a, b) => b[1].amount - a[1].amount);

                            return (
                              <>
                                {sortedIncomes.length > 0 && (
                                  <div>
                                    <h6 className="text-[10px] font-bold uppercase tracking-widest text-success mb-2">Ingresos por Categoría</h6>
                                    <div className="flex flex-col gap-2">
                                      {sortedIncomes.map(([category, data]) => {
                                        const catKey = `income-${item.monthIndex}-${category}`;
                                        const isCatExpanded = expandedCategory === catKey;
                                        return (
                                          <div key={category} className="flex flex-col gap-1">
                                            <div 
                                              onClick={(e) => { e.stopPropagation(); setExpandedCategory(isCatExpanded ? null : catKey); }}
                                              className="flex justify-between items-center p-2 rounded-lg bg-success/5 hover:bg-success/10 border border-success/10 transition-colors cursor-pointer"
                                            >
                                              <div className="flex flex-col overflow-hidden">
                                                <div className="flex items-center gap-2">
                                                  <span className="text-sm font-bold truncate text-success">{category}</span>
                                                  {isCatExpanded ? <ChevronUp size={12} className="text-success" /> : <ChevronDown size={12} className="text-success/50" />}
                                                </div>
                                                <span className="text-[10px] text-success/70">{data.count} {data.count === 1 ? 'movimiento' : 'movimientos'}</span>
                                              </div>
                                              <span className="text-sm font-bold whitespace-nowrap text-success">
                                                +${data.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                              </span>
                                            </div>
                                            {isCatExpanded && (
                                              <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="flex flex-col gap-1 pl-4 mb-2">
                                                {monthTxs.filter(tx => tx.type === 'income' && tx.category === category).map(tx => (
                                                  <div key={tx.id} className="flex justify-between items-center py-1 border-b border-surface-highest/5 last:border-0">
                                                    <div className="flex flex-col overflow-hidden">
                                                      <span className="text-[11px] text-text-muted truncate pr-2">{tx.merchant || 'Ingreso'}</span>
                                                      <span className="text-[9px] text-text-muted/60">{new Date(tx.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</span>
                                                    </div>
                                                    <span className="text-[11px] font-bold text-success whitespace-nowrap">+${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                                                  </div>
                                                ))}
                                              </motion.div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {sortedExpenses.length > 0 && (
                                  <div>
                                    <h6 className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">Gastos por Categoría</h6>
                                    <div className="flex flex-col gap-2">
                                      {sortedExpenses.map(([category, data]) => {
                                        const catKey = `expense-${item.monthIndex}-${category}`;
                                        const isCatExpanded = expandedCategory === catKey;
                                        return (
                                          <div key={category} className="flex flex-col gap-1">
                                            <div 
                                              onClick={(e) => { e.stopPropagation(); setExpandedCategory(isCatExpanded ? null : catKey); }}
                                              className="flex justify-between items-center p-2 rounded-lg bg-surface-high/50 hover:bg-surface-high border border-surface-highest/10 transition-colors cursor-pointer"
                                            >
                                              <div className="flex flex-col overflow-hidden">
                                                <div className="flex items-center gap-2">
                                                  <span className="text-sm font-bold truncate text-on-surface">{category}</span>
                                                  {isCatExpanded ? <ChevronUp size={12} className="text-text-muted" /> : <ChevronDown size={12} className="text-text-muted/50" />}
                                                </div>
                                                <span className="text-[10px] text-text-muted">{data.count} {data.count === 1 ? 'movimiento' : 'movimientos'}</span>
                                              </div>
                                              <span className="text-sm font-bold whitespace-nowrap text-on-surface">
                                                -${data.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                                              </span>
                                            </div>
                                            {isCatExpanded && (
                                              <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="flex flex-col gap-1 pl-4 mb-2">
                                                {monthTxs.filter(tx => tx.type === 'expense' && tx.category === category).map(tx => (
                                                  <div key={tx.id} className="flex justify-between items-center py-1 border-b border-surface-highest/5 last:border-0">
                                                    <div className="flex flex-col overflow-hidden">
                                                      <span className="text-[11px] text-text-muted truncate pr-2">{tx.merchant}</span>
                                                      <span className="text-[9px] text-text-muted/60">{new Date(tx.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</span>
                                                    </div>
                                                    <span className="text-[11px] font-bold text-on-surface whitespace-nowrap">-${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                                                  </div>
                                                ))}
                                              </motion.div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
