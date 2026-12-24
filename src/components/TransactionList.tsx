import React, { useState, useMemo, useEffect } from 'react';
import { AppState, Transaction } from '../types';
import { CATEGORIES } from '../utils/categories';
import { formatDate, formatMoney, resolveActiveUsers } from '../utils/formatters';
import { Search, Edit2, Trash2, ArrowUpRight, ArrowDownLeft, CheckCircle2, X, Camera } from 'lucide-react';
import { HoldToConfirmButton } from './HoldToConfirmButton';
import { LiquidHeartButton } from './LiquidHeartButton';

interface TransactionListProps {
  state: AppState;
  externalSearchQuery?: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
  onToggleLike?: (id: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  state,
  externalSearchQuery = '',
  onEdit,
  onDelete,
  onAddNew,
  onToggleLike,
}) => {
  const [searchTerm, setSearchTerm] = useState(externalSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterPayer, setFilterPayer] = useState<'all' | 'me' | 'friend' | 'loans'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest'>('newest');
  const [viewingReceipt, setViewingReceipt] = useState<string | null>(null);

  useEffect(() => {
    setSearchTerm(externalSearchQuery);
  }, [externalSearchQuery]);

  // Close receipt lightbox on Escape key
  useEffect(() => {
    if (!viewingReceipt) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewingReceipt(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingReceipt]);

  const { activeUser, friend } = resolveActiveUsers(state);

  // Filtered and sorted list
  const filtered = useMemo(() => {
    const list = state.transactions.filter((tx) => {
      // Search text (title, note, or amounts)
      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        tx.title.toLowerCase().includes(query) ||
        (tx.note && tx.note.toLowerCase().includes(query)) ||
        tx.amount.toString().includes(query) ||
        tx.payerOwedAmount.toString().includes(query);

      // Category
      const matchesCategory =
        selectedCategory === 'all' || tx.category === selectedCategory;

      // Payer / Type filter
      const matchesPayer =
        filterPayer === 'all' ||
        (filterPayer === 'me' && tx.paidBy === activeUser.id) ||
        (filterPayer === 'friend' && tx.paidBy === friend.id) ||
        (filterPayer === 'loans' && Boolean(tx.isLoan || tx.category === 'loan' || tx.type === 'loan'));

      return matchesSearch && matchesCategory && matchesPayer;
    });

    // Sort according to selection
    return list.sort((a, b) => {
      if (sortBy === 'highest') {
        return b.amount - a.amount;
      }
      const dateCmp = (a.date || '').localeCompare(b.date || '');
      if (dateCmp !== 0) {
        return sortBy === 'oldest' ? dateCmp : -dateCmp;
      }
      return sortBy === 'oldest'
        ? (a.createdAt || 0) - (b.createdAt || 0)
        : (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [state.transactions, searchTerm, selectedCategory, filterPayer, sortBy, activeUser.id, friend.id]);

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="space-y-2.5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search expenses, amounts, notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-sm"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <button
            onClick={() => setFilterPayer('all')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all whitespace-nowrap ${
              filterPayer === 'all'
                ? 'bg-slate-800 text-white dark:bg-slate-700 dark:text-white font-semibold'
                : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            All Activity
          </button>
          <button
            onClick={() => setFilterPayer('me')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all whitespace-nowrap ${
              filterPayer === 'me'
                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-500/40'
                : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            Paid by You
          </button>
          <button
            onClick={() => setFilterPayer('friend')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all whitespace-nowrap ${
              filterPayer === 'friend'
                ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold border border-rose-500/40'
                : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            Paid by {friend.name.split(' ')[0]}
          </button>
          <button
            onClick={() => setFilterPayer('loans')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all whitespace-nowrap flex items-center gap-1 ${
              filterPayer === 'loans'
                ? 'bg-emerald-500 text-slate-950 font-bold border border-emerald-400 shadow-sm'
                : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <span>🤝</span>
            <span>Loans</span>
          </button>

          {/* Category Dropdown Pill */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs focus:outline-none focus:border-emerald-500 shadow-sm"
          >
            <option value="all">All Categories</option>
            {Object.values(CATEGORIES).map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.emoji} {cat.label}
              </option>
            ))}
          </select>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs focus:outline-none focus:border-emerald-500 shadow-sm"
          >
            <option value="newest">🕒 Newest</option>
            <option value="oldest">📅 Oldest</option>
            <option value="highest">💰 Highest</option>
          </select>
        </div>

        {/* Active Filter Info Banner */}
        {(searchTerm || selectedCategory !== 'all' || filterPayer !== 'all' || sortBy !== 'newest') && (
          <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Showing {filtered.length} of {state.transactions.length} items
            </span>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setFilterPayer('all');
                setSortBy('newest');
              }}
              className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* List Feed */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-3xl bg-white/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center text-2xl mb-3">
            🔍
          </div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No transactions found</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            {searchTerm || selectedCategory !== 'all' || filterPayer !== 'all'
              ? 'Try adjusting your search or category filters.'
              : 'Start tracking by recording your first expense together!'}
          </p>
          <button
            onClick={onAddNew}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold shadow-md hover:bg-emerald-400 transition-colors"
          >
            + Add Expense
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((tx) => {
            const catMeta = CATEGORIES[tx.category] || CATEGORIES.other;
            const youPaid = tx.paidBy === activeUser.id;
            const isSettlement = tx.isSettlement;
            const isLoan = !isSettlement && Boolean(tx.isLoan || tx.category === 'loan' || tx.type === 'loan');

            return (
              <div
                key={tx.id}
                className="group relative flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900/80 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700/80 transition-all shadow-sm"
              >
                {/* Left side: Icon + Title + Meta */}
                <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 border ${
                      isLoan
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                        : catMeta.bgColor
                    }`}
                  >
                    {isSettlement ? '🤝' : isLoan ? '💵' : catMeta.emoji}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {tx.title}
                      </h4>
                      {isSettlement && (
                        <span className="px-1.5 py-0.5 rounded-md bg-teal-500/20 text-teal-700 dark:text-teal-400 text-[10px] font-bold">
                          Settled
                        </span>
                      )}
                      {isLoan && (
                        <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          🤝 Loan
                        </span>
                      )}
                      {tx.approvalStatus === 'pending_approval' && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-400 text-[10px] font-bold border border-amber-500/30">
                          ⏳ Pending Approval
                        </span>
                      )}
                      {tx.approvalStatus === 'on_hold' && (
                        <span className="px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-700 dark:text-rose-400 text-[10px] font-bold border border-rose-500/30">
                          🔒 On Hold (72h)
                        </span>
                      )}
                      {tx.approvalStatus === 'disputed_review' && (
                        <span className="px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-bold border border-purple-500/30">
                          ⚖️ 72h Review
                        </span>
                      )}
                      {tx.approvalStatus === 'rejected' && (
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-500/20 text-slate-600 dark:text-slate-400 text-[10px] font-bold border border-slate-500/30">
                          ❌ Rejected
                        </span>
                      )}
                      {tx.deletionStatus === 'pending_deletion' && (
                        <span className="px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-bold border border-rose-500/30 flex items-center gap-1 animate-pulse">
                          <Trash2 className="w-2.5 h-2.5" /> Deletion Pending
                        </span>
                      )}
                      {tx.items && tx.items.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[10px] font-semibold">
                          {tx.items.length} items
                        </span>
                      )}
                      {tx.receiptUrl && (
                        <button
                          type="button"
                          onClick={() => setViewingReceipt(tx.receiptUrl!)}
                          className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 text-[10px] font-semibold"
                          title="View attached receipt"
                        >
                          <Camera className="w-3 h-3" />
                          <span>Receipt</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      <span>{formatDate(tx.date)}</span>
                      <span>•</span>
                      <span className="truncate">
                        {isSettlement
                          ? youPaid
                            ? `You settled to ${friend.name.split(' ')[0]}`
                            : `${friend.name.split(' ')[0]} settled to you`
                          : isLoan
                          ? youPaid
                            ? `You loaned to ${friend.name.split(' ')[0]}`
                            : `${friend.name.split(' ')[0]} loaned to you`
                          : youPaid
                          ? 'You paid'
                          : `${friend.name.split(' ')[0]} paid`}
                        {!isSettlement && !isLoan && tx.splitType === 'equal_split' && ' (50/50)'}
                      </span>
                      {tx.note && (
                        <>
                          <span>•</span>
                          <span
                            title={tx.note}
                            className="italic text-slate-400 dark:text-slate-500 truncate max-w-[120px]"
                          >
                            {tx.note}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right side: Amount and actions */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    {/* The impact on your balance */}
                    <div
                      className={`text-xs sm:text-sm font-bold flex items-center justify-end gap-1 ${
                        isSettlement
                          ? 'text-teal-600 dark:text-teal-400'
                          : youPaid
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isSettlement ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{formatMoney(tx.amount, state.currency)}</span>
                        </>
                      ) : (
                        <>
                          {youPaid ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {youPaid ? '+' : '-'}
                            {formatMoney(tx.payerOwedAmount, state.currency)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Total cost description */}
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">
                      {isSettlement
                        ? 'Settlement'
                        : isLoan
                        ? '100% Cash Loan'
                        : `total ${formatMoney(tx.amount, state.currency)}`}
                    </p>
                  </div>

                  {/* Actions Dropdown / Buttons */}
                  <div className="flex items-center gap-1.5">
                    {onToggleLike && (
                      <div
                        className={
                          tx.isLiked
                            ? 'opacity-100'
                            : 'opacity-80 sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity'
                        }
                      >
                        <LiquidHeartButton
                          size="sm"
                          isLiked={Boolean(tx.isLiked)}
                          onToggle={() => onToggleLike(tx.id)}
                          ariaLabel={`Appreciate ${tx.title}`}
                          title={tx.isLiked ? 'Remove appreciation' : 'Appreciate transaction'}
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                      {!isSettlement && (
                        <button
                          onClick={() => onEdit(tx)}
                          title="Edit transaction"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <HoldToConfirmButton
                        variant="icon"
                        onConfirm={() => onDelete(tx.id)}
                        title="Hold to delete transaction"
                        hintText="Hold to delete"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </HoldToConfirmButton>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Lightbox Modal */}
      {viewingReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
          onClick={() => setViewingReceipt(null)}
        >
          <div
            className="relative max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-500" />
                Attached Receipt
              </span>
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 overflow-auto max-h-[75vh] flex justify-center">
              <img
                src={viewingReceipt}
                alt="Receipt"
                className="max-w-full max-h-[70vh] rounded-lg object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
