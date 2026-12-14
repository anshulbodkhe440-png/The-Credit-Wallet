import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUpRight,
  ArrowDownRight,
  CircleDot,
  FileText,
  CalendarCheck,
  RotateCcw,
} from 'lucide-react';
import type {
  Transaction,
  TransactionFilter,
  TransactionSort,
} from '../types/wallet';
import {
  filterAndSortTransactions,
  formatCredits,
} from '../utils/walletService';

interface TransactionHistoryProps {
  transactions: Transaction[];
}

const FILTER_OPTIONS: { id: TransactionFilter; label: string }[] = [
  { id: 'ALL', label: 'All Transactions' },
  { id: 'CREDIT_ADDITION', label: 'Credits Added' },
  { id: 'CREDIT_SPENDING', label: 'Credits Spent' },
  { id: 'SESSIONS', label: 'Session Activity' },
];

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
}) => {
  const [filter, setFilter] = useState<TransactionFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState<TransactionSort>('NEWEST');

  const visibleTransactions = useMemo(() => {
    return filterAndSortTransactions(transactions, filter, searchQuery, sort);
  }, [transactions, filter, searchQuery, sort]);

  const getTypeLabel = (type: Transaction['type']) => {
    switch (type) {
      case 'INITIAL_BALANCE':
        return 'Initial Balance';
      case 'CREDIT_ADDITION':
        return 'Credit Addition';
      case 'CREDIT_SPENDING':
        return 'Credit Spending';
      case 'SESSION_BOOKING':
        return 'Session Booking';
      case 'SESSION_REFUND':
        return 'Session Refund';
    }
  };

  const getAmountDisplay = (tx: Transaction) => {
    if (tx.type === 'CREDIT_ADDITION' || tx.type === 'SESSION_REFUND') {
      return `+${formatCredits(tx.amount)}`;
    }
    if (tx.type === 'CREDIT_SPENDING' || tx.type === 'SESSION_BOOKING') {
      return `-${formatCredits(tx.amount)}`;
    }
    return formatCredits(tx.amount);
  };

  const getTypeStyle = (type: Transaction['type']) => {
    if (type === 'CREDIT_ADDITION' || type === 'SESSION_REFUND') return 'text-[#034F46]';
    if (type === 'CREDIT_SPENDING' || type === 'SESSION_BOOKING') return 'text-[#D9483B]';
    return 'text-[#1A1A1A]';
  };

  const renderTypeIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'CREDIT_ADDITION':
        return <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />;
      case 'CREDIT_SPENDING':
        return <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />;
      case 'SESSION_BOOKING':
        return <CalendarCheck className="w-3.5 h-3.5 shrink-0" />;
      case 'SESSION_REFUND':
        return <RotateCcw className="w-3.5 h-3.5 shrink-0" />;
      default:
        return <CircleDot className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  return (
    <section
      id="transactions"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FFFFEB]"
    >
      <div className="max-w-[1220px] mx-auto">
        <div className="mb-8 sm:mb-10">
          <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
            COMPLETE LEDGER
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-[#1A1A1A]">
            Transaction <em className="italic font-normal text-[#034F46]">history</em>.
          </h2>
          <p className="font-body text-[#77776F] text-base sm:text-lg mt-2">
            Every credit, session booking, and refund accounted for.
          </p>
        </div>

        <div className="wf-card rounded-[28px] p-5 sm:p-7">
          {/* Filter, Search & Sort Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E2E1D7]">
            <div
              role="tablist"
              aria-label="Filter transactions"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAEAE2] rounded-2xl sm:rounded-full"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(opt.id)}
                    className={`min-h-[36px] px-4 py-1.5 rounded-full font-mono-tech text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                        : 'text-[#77776F] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#77776F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, booking, or session..."
                  aria-label="Search transaction descriptions and transaction IDs"
                  className="w-full min-h-[42px] wf-input rounded-full pl-10 pr-4 py-2 text-sm text-[#1A1A1A] placeholder:text-[#77776F]"
                />
              </div>

              <div className="relative">
                <ArrowUpDown className="w-4 h-4 text-[#77776F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as TransactionSort)}
                  aria-label="Sort transactions"
                  className="w-full sm:w-auto min-h-[42px] wf-input rounded-full pl-10 pr-8 py-2 font-mono-tech text-xs text-[#1A1A1A] cursor-pointer"
                >
                  <option value="NEWEST">Newest First</option>
                  <option value="OLDEST">Oldest First</option>
                  <option value="HIGHEST">Highest Amount</option>
                  <option value="LOWEST">Lowest Amount</option>
                </select>
              </div>
            </div>
          </div>

          {visibleTransactions.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-[#EAEAE2] mx-auto flex items-center justify-center text-[#77776F] mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl font-medium text-[#1A1A1A]">
                No matching transactions found
              </h3>
              <p className="font-body text-sm text-[#77776F] max-w-md mx-auto mt-1.5">
                No ledger entries match your current filter or search query. Clear
                your filters to inspect all transactions.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('ALL');
                  setSearchQuery('');
                  setSort('NEWEST');
                }}
                className="mt-5 min-h-[42px] px-6 py-2 rounded-full wf-btn-yellow font-mono-tech text-xs font-semibold cursor-pointer"
              >
                CLEAR FILTERS
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Ledger Table */}
              <div className="hidden lg:block overflow-x-auto pt-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E1D7] font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#77776F]">
                      <th className="py-3.5 pr-4 font-medium">Transaction ID</th>
                      <th className="py-3.5 px-4 font-medium">Date</th>
                      <th className="py-3.5 px-4 font-medium">Time</th>
                      <th className="py-3.5 px-4 font-medium">Description</th>
                      <th className="py-3.5 px-4 font-medium">Type</th>
                      <th className="py-3.5 px-4 font-medium text-right">Credits</th>
                      <th className="py-3.5 px-4 font-medium text-right">Prev Bal</th>
                      <th className="py-3.5 px-4 font-medium text-right">Updated Bal</th>
                      <th className="py-3.5 pl-4 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E1D7] text-sm">
                    {visibleTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="hover:bg-[#FFFFEB]/70 transition-colors"
                      >
                        <td className="py-4 pr-4 font-mono-tech text-xs text-[#1A1A1A] font-medium whitespace-nowrap">
                          {tx.id}
                        </td>
                        <td className="py-4 px-4 font-mono-tech text-xs text-[#77776F] whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="py-4 px-4 font-mono-tech text-xs text-[#77776F] whitespace-nowrap">
                          {tx.time}
                        </td>
                        <td className="py-4 px-4 font-body text-[#1A1A1A] font-medium max-w-[280px] truncate">
                          {tx.description}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-mono-tech text-xs font-medium ${getTypeStyle(
                              tx.type
                            )}`}
                          >
                            {renderTypeIcon(tx.type)}
                            {getTypeLabel(tx.type)}
                          </span>
                        </td>
                        <td
                          className={`py-4 px-4 font-mono-tech text-sm font-semibold text-right tabular-nums whitespace-nowrap ${getTypeStyle(
                            tx.type
                          )}`}
                        >
                          {getAmountDisplay(tx)} CR
                        </td>
                        <td className="py-4 px-4 font-mono-tech text-xs text-[#77776F] text-right tabular-nums whitespace-nowrap">
                          {formatCredits(tx.previousBalance)} CR
                        </td>
                        <td className="py-4 px-4 font-mono-tech text-xs font-semibold text-[#1A1A1A] text-right tabular-nums whitespace-nowrap">
                          {formatCredits(tx.updatedBalance)} CR
                        </td>
                        <td className="py-4 pl-4 font-mono-tech text-[11px] text-right text-[#034F46] font-medium whitespace-nowrap">
                          {tx.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Responsive Cards */}
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4 pt-5">
                {visibleTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="wf-card-cream rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono-tech text-[11px] text-[#77776F] truncate">
                          {tx.id}
                        </p>
                        <h4 className="font-body font-medium text-[#1A1A1A] text-sm mt-0.5 break-words">
                          {tx.description}
                        </h4>
                      </div>
                      <span
                        className={`font-mono-tech text-base font-bold tabular-nums shrink-0 ${getTypeStyle(
                          tx.type
                        )}`}
                      >
                        {getAmountDisplay(tx)} CR
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-tech text-[#77776F]">
                      <span className={getTypeStyle(tx.type)}>
                        {getTypeLabel(tx.type)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{tx.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tx.time}</span>
                    </div>

                    <div className="pt-2.5 border-t border-[#E2E1D7] flex items-center justify-between text-xs font-mono-tech">
                      <span className="text-[#77776F] tabular-nums">
                        Prev: {formatCredits(tx.previousBalance)} CR
                      </span>
                      <span className="text-[#1A1A1A] font-semibold tabular-nums">
                        Updated: {formatCredits(tx.updatedBalance)} CR
                      </span>
                      <span className="text-[#034F46] font-medium">{tx.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
