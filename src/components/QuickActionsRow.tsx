import React from 'react';
import { PlusCircle, HandCoins, ListPlus, CheckCircle2, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface QuickActionsRowProps {
  onAddExpense: () => void;
  onLoan: () => void;
  onSplitBill: () => void;
  onRecordPayment: () => void;
  onRecurringBills: () => void;
  onCustomSplit: () => void;
}

export const QuickActionsRow: React.FC<QuickActionsRowProps> = ({
  onAddExpense,
  onLoan,
  onSplitBill,
  onRecordPayment,
  onRecurringBills,
  onCustomSplit,
}) => {
  return (
    <div className="w-full my-3 select-none">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5 px-0.5">
        Quick Actions
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {/* 1. Add Expense */}
        <MagneticButton
          type="button"
          onClick={onAddExpense}
          magneticStrength={0.26}
          magneticMaxOffset={7}
          className="rounded-2xl py-3 px-2 btn-neon-cyan flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform"
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <PlusCircle className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-xs font-extrabold whitespace-nowrap">
            Add Expense
          </span>
        </MagneticButton>

        {/* 2. Cash Loan */}
        <MagneticButton
          type="button"
          onClick={onLoan}
          magneticStrength={0.26}
          magneticMaxOffset={7}
          className="rounded-2xl py-3 px-2 btn-glass-action flex flex-col items-center justify-center gap-1.5 active:scale-95"
        >
          <div className="w-6 h-6 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <HandCoins className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs font-semibold text-purple-950 dark:text-white whitespace-nowrap">
            Cash Loan
          </span>
        </MagneticButton>

        {/* 3. Split Bill (Itemized) */}
        <MagneticButton
          type="button"
          onClick={onSplitBill}
          magneticStrength={0.26}
          magneticMaxOffset={7}
          className="rounded-2xl py-3 px-2 btn-glass-action flex flex-col items-center justify-center gap-1.5 active:scale-95"
        >
          <div className="w-6 h-6 flex items-center justify-center text-purple-600 dark:text-slate-200">
            <ListPlus className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs font-semibold text-purple-950 dark:text-white whitespace-nowrap">
            Split Bill
          </span>
        </MagneticButton>

        {/* 4. Record Payment */}
        <MagneticButton
          type="button"
          onClick={onRecordPayment}
          magneticStrength={0.26}
          magneticMaxOffset={7}
          className="rounded-2xl py-3 px-2 btn-glass-action flex flex-col items-center justify-center gap-1.5 active:scale-95"
        >
          <div className="w-6 h-6 flex items-center justify-center text-[#0284c7] dark:text-slate-200">
            <CheckCircle2 className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs font-semibold text-purple-950 dark:text-white whitespace-nowrap">
            Record Payment
          </span>
        </MagneticButton>

        {/* 5. Recurring Bills */}
        <MagneticButton
          type="button"
          onClick={onRecurringBills}
          magneticStrength={0.26}
          magneticMaxOffset={7}
          className="rounded-2xl py-3 px-2 btn-glass-action flex flex-col items-center justify-center gap-1.5 active:scale-95"
        >
          <div className="w-6 h-6 flex items-center justify-center text-[#ea580c] dark:text-slate-200">
            <RefreshCw className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs font-semibold text-purple-950 dark:text-white whitespace-nowrap">
            Recurring Bills
          </span>
        </MagneticButton>

        {/* 6. Custom Split */}
        <MagneticButton
          type="button"
          onClick={onCustomSplit}
          magneticStrength={0.26}
          magneticMaxOffset={7}
          className="rounded-2xl py-3 px-2 btn-glass-action flex flex-col items-center justify-center gap-1.5 active:scale-95"
        >
          <div className="w-6 h-6 flex items-center justify-center text-purple-600 dark:text-slate-200">
            <SlidersHorizontal className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs font-semibold text-purple-950 dark:text-white whitespace-nowrap">
            Custom Split
          </span>
        </MagneticButton>
      </div>
    </div>
  );
};
