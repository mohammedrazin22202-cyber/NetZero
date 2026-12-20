import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  PlusCircle,
  Hand,
  SunMoon,
  Search,
  CheckCircle2,
  Keyboard,
  X,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { MagneticButton } from './MagneticButton';
import { NavItemKey } from './Sidebar';

interface TapPillGuideProps {
  activeNav: NavItemKey;
  onAddExpense: () => void;
  onToggleTheme: () => void;
  onOpenSettle: () => void;
  onOpenShortcuts: () => void;
  onFocusSearch: () => void;
}

interface GuideStep {
  id: string;
  badge: string;
  message: string;
  actionLabel?: string;
  icon: React.ReactNode;
  onAction?: () => void;
}

const STORAGE_KEY = 'netzero_tap_guide_minimized';

export const TapPillGuide: React.FC<TapPillGuideProps> = ({
  activeNav,
  onAddExpense,
  onToggleTheme,
  onOpenSettle,
  onOpenShortcuts,
  onFocusSearch,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(isMinimized));
    } catch {
      // ignore storage failure
    }
  }, [isMinimized]);

  // Gently surface a relevant tip when switching into Transactions or Settlements
  useEffect(() => {
    if (activeNav === 'transactions') {
      setStepIndex(1);
    } else if (activeNav === 'settlements') {
      setStepIndex(4);
    }
  }, [activeNav]);

  const steps: GuideStep[] = [
    {
      id: 'add-expense',
      badge: 'Quick Log',
      message: 'Tap Add Expense (or press N) to log a split or cash loan.',
      actionLabel: 'Add Expense',
      icon: <PlusCircle className="w-3.5 h-3.5 text-[#0284c7] dark:text-cyan-400" />,
      onAction: onAddExpense,
    },
    {
      id: 'hold-delete',
      badge: 'Safe Delete',
      message: 'Press & hold any Delete icon for 1s to confirm — single taps will not delete.',
      icon: <Hand className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />,
    },
    {
      id: 'theme-squash',
      badge: 'Theme',
      message: 'Tap the Sun/Moon toggle (or press T) to switch Dark & Light themes.',
      actionLabel: 'Try Theme',
      icon: <SunMoon className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />,
      onAction: onToggleTheme,
    },
    {
      id: 'global-search',
      badge: 'Search',
      message: 'Press Ctrl + K anytime to filter transactions, friends, and notes.',
      actionLabel: 'Search',
      icon: <Search className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />,
      onAction: onFocusSearch,
    },
    {
      id: 'settle-up',
      badge: 'Settle',
      message: 'Tap Settle Up to record repayments or share balances via WhatsApp.',
      actionLabel: 'Settle Up',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
      onAction: onOpenSettle,
    },
    {
      id: 'shortcuts',
      badge: 'Shortcuts',
      message: 'Press ? to view or customize all keyboard shortcuts.',
      actionLabel: 'Shortcuts',
      icon: <Keyboard className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400" />,
      onAction: onOpenShortcuts,
    },
  ];

  const currentStep = steps[stepIndex % steps.length];

  const handleAdvance = () => {
    triggerHaptic('light');
    setStepIndex((prev) => (prev + 1) % steps.length);
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-30 print:hidden animate-scaleIn">
        <MagneticButton
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setIsMinimized(false);
          }}
          magneticStrength={0.3}
          magneticMaxOffset={6}
          title="Open Tap Pill Guide"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-[#140c26]/95 backdrop-blur-xl border border-purple-200 dark:border-purple-500/40 text-xs font-bold text-slate-800 dark:text-purple-200 shadow-[0_8px_24px_rgba(56,189,248,0.18)] dark:shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:border-[#38bdf8] dark:hover:border-cyan-400/70 active:scale-95 transition-all"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#0284c7] dark:text-cyan-400" />
          <span>Tap Guide</span>
        </MagneticButton>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Interactive Tap Pill Guide"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 lg:left-[calc(50%+110px)] z-30 w-[calc(100%-1.5rem)] max-w-2xl print:hidden animate-scaleIn"
    >
      <div className="rounded-full bg-white/92 dark:bg-[#130b24]/92 backdrop-blur-2xl border border-purple-200/90 dark:border-purple-500/40 shadow-[0_12px_32px_rgba(56,189,248,0.18),0_4px_16px_rgba(251,146,60,0.12)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.7),0_0_24px_rgba(168,85,247,0.28)] px-3 py-2 flex items-center gap-2 sm:gap-3">
        {/* Tap-to-next main pill area */}
        <button
          type="button"
          onClick={handleAdvance}
          title="Tap to cycle guide tips"
          className="flex-1 min-w-0 flex items-center gap-2.5 text-left rounded-full px-1.5 py-0.5 hover:bg-purple-50/70 dark:hover:bg-white/5 active:scale-[0.99] transition-all group"
        >
          <span className="w-7 h-7 rounded-full bg-purple-100/90 dark:bg-purple-950/90 border border-purple-200 dark:border-purple-500/40 flex items-center justify-center shrink-0">
            {currentStep.icon}
          </span>

          <div key={currentStep.id} className="min-w-0 flex-1 animate-fadeIn">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0284c7] dark:text-cyan-400">
                <Sparkles className="w-2.5 h-2.5" />
                {currentStep.badge}
              </span>
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                • Tap pill for next ({stepIndex + 1}/{steps.length})
              </span>
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
              {currentStep.message}
            </p>
          </div>

          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0284c7] dark:group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
        </button>

        {/* Tappable Step Indicator Pills */}
        <div className="hidden md:flex items-center gap-1 shrink-0" role="tablist" aria-label="Guide steps">
          {steps.map((step, idx) => {
            const isCurrent = idx === stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Guide step ${idx + 1}: ${step.badge}`}
                onClick={() => {
                  triggerHaptic('light');
                  setStepIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  isCurrent
                    ? 'w-5 bg-gradient-to-r from-[#38bdf8] to-[#a855f7] dark:from-[#00f0ff] dark:to-[#a855f7]'
                    : 'w-1.5 bg-purple-200 dark:bg-purple-800/80 hover:bg-purple-400 dark:hover:bg-purple-500'
                }`}
              />
            );
          })}
        </div>

        {/* Optional Quick-Try Action Pill */}
        {currentStep.actionLabel && currentStep.onAction && (
          <MagneticButton
            type="button"
            onClick={() => {
              triggerHaptic('light');
              currentStep.onAction?.();
            }}
            magneticStrength={0.28}
            magneticMaxOffset={5}
            className="shrink-0 px-3 py-1 rounded-full btn-neon-cyan text-[11px] font-bold whitespace-nowrap"
          >
            {currentStep.actionLabel}
          </MagneticButton>
        )}

        {/* Minimize Pill */}
        <MagneticButton
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setIsMinimized(true);
          }}
          magneticStrength={0.32}
          magneticMaxOffset={4}
          aria-label="Minimize Tap Pill Guide"
          title="Minimize guide"
          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-purple-100/70 dark:hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </MagneticButton>
      </div>
    </div>
  );
};
