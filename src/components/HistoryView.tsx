import React from 'react';
import { TrendingUp, BarChart3, ChevronRight } from 'lucide-react';
import { MOCK_HISTORY } from '../constants';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function HistoryView() {
  const years = [2023, 2022, 2021, 2020];
  const [selectedYear, setSelectedYear] = React.useState(2023);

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
                ? "bg-primary text-background-dark" 
                : "bg-surface-high text-text-muted"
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
            <p className="text-text-muted text-[10px] font-bold uppercase tracking-[0.2em] mb-1 font-display">Yearly Consolidated</p>
            <h3 className="text-3xl font-extrabold tracking-tight font-display">$42,850.00</h3>
            <p className="text-primary text-[10px] font-bold flex items-center gap-1 mt-1 font-display">
              <TrendingUp size={12} />
              +$4,120.00 NET SURPLUS
            </p>
          </div>
          <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <BarChart3 size={20} />
          </div>
        </div>

        {/* Mini Chart */}
        <div className="flex items-end gap-1.5 h-16 w-full relative z-10">
          {[40, 55, 45, 70, 60, 85, 95, 75, 65, 80, 50, 60].map((height, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              className={cn(
                "flex-1 rounded-t-sm",
                i === 6 ? "bg-primary shadow-[0_0_10px_rgba(19,236,91,0.4)]" : "bg-primary/20"
              )}
            />
          ))}
        </div>
        <div className="flex justify-between mt-2 text-[9px] text-text-muted font-bold uppercase tracking-widest font-display">
          <span>Jan</span>
          <span>Jun</span>
          <span>Dec</span>
        </div>
      </section>

      {/* Monthly Summaries */}
      <section className="space-y-4">
        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-muted px-1">Monthly Summaries</h4>
        <div className="flex flex-col gap-4">
          {MOCK_HISTORY.map((item, index) => (
            <div 
              key={item.month} 
              className={cn(
                "bg-surface rounded-xl p-4 border border-surface-highest/10 flex flex-col gap-4 transition-all hover:border-primary/20",
                index > 2 && "opacity-60"
              )}
            >
              <div className="flex justify-between items-center">
                <p className="font-extrabold text-lg font-display">{item.month}</p>
                <span className={cn(
                  "font-bold text-xs px-3 py-1 rounded-full",
                  item.surplus >= 0 ? "text-primary bg-primary/10" : "text-red-400 bg-red-400/10"
                )}>
                  {item.surplus >= 0 ? `+$${item.surplus.toLocaleString()}` : `-$${Math.abs(item.surplus).toLocaleString()}`}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider font-display">Total Income</span>
                  <span className="text-sm font-bold font-display">${item.income.toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[9px] text-text-muted font-bold uppercase tracking-wider font-display">Total Spent</span>
                  <span className="text-sm font-bold font-display">${item.spent.toLocaleString()}</span>
                </div>
              </div>
              <div className="h-[1px] bg-surface-highest/20 w-full"></div>
              <div className="flex justify-between items-center text-[10px] font-display">
                <span className="text-text-muted font-medium">Carry-over to {item.month.slice(0, 3)}</span>
                <span className={cn("font-bold", item.surplus >= 0 ? "text-primary" : "text-red-400")}>
                  {item.surplus >= 0 ? `+$${item.surplus.toLocaleString()} Surplus` : `-$${Math.abs(item.surplus).toLocaleString()} Deficit`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
