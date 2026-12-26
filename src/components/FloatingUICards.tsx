import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  Scale,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  PieChart,
  Zap,
} from 'lucide-react';
import { Currency } from '../types';

export const LoginFloatingCards: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="hidden lg:block fixed inset-0 pointer-events-none select-none overflow-hidden z-[2] print:hidden"
    >
      {/* Top-left floating preview card */}
      <div
        className="floating-ui-card animate-ui-card-a absolute top-[14%] left-[7%] w-56 rounded-2xl p-3.5 bg-[#120b24]/75 border border-cyan-400/35 backdrop-blur-xl shadow-[0_14px_38px_rgba(0,0,0,0.45),0_0_24px_rgba(0,240,255,0.16)]"
        style={{ '--ui-float-duration': '9.5s', '--ui-float-delay': '-1.2s', '--ui-tilt': '-4deg' } as React.CSSProperties}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            <Scale className="w-3.5 h-3.5" />
            <span>Smart Split</span>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
            50 / 50
          </span>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] text-slate-400">NetZero Balance</p>
            <p className="text-lg font-extrabold text-white tracking-tight">Auto-Balanced</p>
          </div>
          <div className="flex items-end gap-1 h-7">
            <span className="w-1.5 h-3 rounded-full bg-purple-400/70" />
            <span className="w-1.5 h-5 rounded-full bg-sky-400/80" />
            <span className="w-1.5 h-7 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(0,240,255,0.7)]" />
          </div>
        </div>
      </div>

      {/* Top-right floating preview card */}
      <div
        className="floating-ui-card animate-ui-card-b absolute top-[18%] right-[6%] w-52 rounded-2xl p-3.5 bg-[#120b24]/75 border border-purple-400/35 backdrop-blur-xl shadow-[0_14px_38px_rgba(0,0,0,0.45),0_0_24px_rgba(168,85,247,0.18)]"
        style={{ '--ui-float-duration': '11s', '--ui-float-delay': '-4s', '--ui-tilt': '3.5deg' } as React.CSSProperties}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white leading-tight">72h Hold Guard</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Mutual dispute check</p>
          </div>
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-300" />
        </div>
      </div>

      {/* Bottom-left floating preview card */}
      <div
        className="floating-ui-card animate-ui-card-c absolute bottom-[16%] left-[9%] w-52 rounded-2xl p-3.5 bg-[#120b24]/75 border border-fuchsia-400/30 backdrop-blur-xl shadow-[0_14px_38px_rgba(0,0,0,0.45),0_0_22px_rgba(232,121,249,0.15)]"
        style={{ '--ui-float-duration': '10.5s', '--ui-float-delay': '-6s', '--ui-tilt': '3deg' } as React.CSSProperties}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
            <RefreshCw className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Live Cloud Sync</p>
            <p className="text-[10px] text-emerald-300/90 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Ready across devices
            </p>
          </div>
        </div>
      </div>

      {/* Bottom-right floating preview card */}
      <div
        className="floating-ui-card animate-ui-card-a absolute bottom-[14%] right-[8%] w-56 rounded-2xl p-3.5 bg-[#120b24]/75 border border-sky-400/35 backdrop-blur-xl shadow-[0_14px_38px_rgba(0,0,0,0.45),0_0_24px_rgba(56,189,248,0.16)]"
        style={{ '--ui-float-duration': '12s', '--ui-float-delay': '-2.5s', '--ui-tilt': '-3deg' } as React.CSSProperties}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quick Settle</span>
          </span>
          <span className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#00f0ff]" />
        </div>
        <p className="text-xs font-semibold text-white">One-tap Excel & WhatsApp summaries</p>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-white/10 text-slate-200">
            Multi-Currency
          </span>
          <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-purple-500/20 text-purple-200 border border-purple-400/25">
            Instant PDF
          </span>
        </div>
      </div>
    </div>
  );
};

interface DashboardFloatingCardsProps {
  netBalance: number;
  currency: Currency;
  activePartnerName: string;
  topCategory?: {
    name: string;
    amount: number;
    percentage: number;
  };
  thisMonthSpent: number;
  lastMonthSpent: number;
  onSettleClick?: () => void;
  onCategoryClick?: () => void;
  onAnalyticsClick?: () => void;
}

export const DashboardFloatingCards: React.FC<DashboardFloatingCardsProps> = ({
  netBalance,
  currency,
  activePartnerName,
  topCategory,
  thisMonthSpent,
  lastMonthSpent,
  onSettleClick,
  onCategoryClick,
  onAnalyticsClick,
}) => {
  const isZero = Math.abs(netBalance) < 0.005;
  const isPositive = netBalance > 0.005;
  const momDelta = thisMonthSpent - lastMonthSpent;
  const maxBar = Math.max(thisMonthSpent, lastMonthSpent, 1);

  return (
    <section
      aria-label="Floating insights cards"
      className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 pb-1 select-none print:hidden"
    >
      {/* Floating Card 1: Settlement Pulse */}
      <button
        type="button"
        onClick={onSettleClick}
        className="floating-ui-card animate-ui-card-a text-left neon-glass-card rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-cyan-400/60 dark:hover:border-cyan-400/60 transition-colors"
        style={{ '--ui-float-duration': '7.2s', '--ui-float-delay': '-0.6s', '--ui-tilt': '-0.6deg' } as React.CSSProperties}
      >
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0284c7] dark:text-cyan-400 mb-1">
            <Zap className="w-3 h-3" />
            <span>Settlement Pulse</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {isZero
              ? `Even with ${activePartnerName}`
              : isPositive
              ? `${activePartnerName} owes you`
              : `You owe ${activePartnerName}`}
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            {isZero
              ? 'Ready for the next split'
              : `${currency.symbol}${Math.abs(netBalance).toFixed(2)} • Tap to settle`}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
          isZero
            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
            : isPositive
            ? 'bg-[#e0f2fe] dark:bg-cyan-950/70 border-[#7dd3fc] dark:border-cyan-400/40 text-[#0284c7] dark:text-cyan-300'
            : 'bg-[#fff4ed] dark:bg-purple-950/70 border-[#fed7aa] dark:border-purple-400/40 text-[#ea580c] dark:text-purple-300'
        }`}>
          {isZero ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : isPositive ? (
            <ArrowUpRight className="w-5 h-5" />
          ) : (
            <ArrowDownRight className="w-5 h-5" />
          )}
        </div>
      </button>

      {/* Floating Card 2: Top Category Spotlight */}
      <button
        type="button"
        onClick={onCategoryClick}
        className="floating-ui-card animate-ui-card-b text-left neon-glass-card rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-purple-400/60 transition-colors"
        style={{ '--ui-float-duration': '8.4s', '--ui-float-delay': '-2.2s', '--ui-tilt': '0.5deg' } as React.CSSProperties}
      >
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-purple-600 dark:text-purple-400 mb-1">
            <PieChart className="w-3 h-3" />
            <span>Top Category</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {topCategory ? topCategory.name : 'No expenses yet'}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-purple-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#c084fc] via-[#38bdf8] to-[#fb923c] dark:from-purple-400 dark:to-cyan-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(topCategory ? 8 : 0, topCategory?.percentage ?? 0))}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
              {topCategory ? `${topCategory.percentage}%` : '0%'}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            {currency.symbol}{(topCategory?.amount ?? 0).toFixed(0)}
          </p>
          <p className="text-[10px] font-medium text-slate-400">shared</p>
        </div>
      </button>

      {/* Floating Card 3: Monthly Pace */}
      <button
        type="button"
        onClick={onAnalyticsClick}
        className="floating-ui-card animate-ui-card-c text-left neon-glass-card rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-orange-300 dark:hover:border-fuchsia-400/60 transition-colors"
        style={{ '--ui-float-duration': '7.8s', '--ui-float-delay': '-3.8s', '--ui-tilt': '-0.4deg' } as React.CSSProperties}
      >
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ea580c] dark:text-fuchsia-400 mb-1">
            <Sparkles className="w-3 h-3" />
            <span>Monthly Pace</span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {currency.symbol}{thisMonthSpent.toFixed(2)}
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {Math.abs(momDelta) < 0.01
              ? 'Matching last month'
              : momDelta > 0
              ? `+${currency.symbol}${momDelta.toFixed(0)} vs last month`
              : `-${currency.symbol}${Math.abs(momDelta).toFixed(0)} vs last month`}
          </p>
        </div>

        {/* Mini floating pace bars */}
        <div className="flex items-end gap-1.5 h-10 shrink-0 pr-1">
          <span
            className="w-2.5 rounded-t-md bg-purple-200 dark:bg-purple-500/40 border border-purple-300/60 dark:border-purple-400/30 transition-all duration-500"
            style={{ height: `${Math.max(22, Math.round((lastMonthSpent / maxBar) * 100))}%` }}
          />
          <span
            className="w-2.5 rounded-t-md bg-gradient-to-t from-[#38bdf8] to-[#7dd3fc] dark:from-cyan-500/80 dark:to-cyan-300 border border-[#bae6fd] dark:border-cyan-200/60 shadow-[0_0_12px_rgba(56,189,248,0.45)] dark:shadow-[0_0_12px_rgba(0,240,255,0.55)] transition-all duration-500"
            style={{ height: `${Math.max(22, Math.round((thisMonthSpent / maxBar) * 100))}%` }}
          />
        </div>
      </button>
    </section>
  );
};
