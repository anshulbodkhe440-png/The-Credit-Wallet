import React, { useMemo, useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import type { Transaction, WalletState } from '../types/wallet';
import { formatCredits } from '../utils/walletService';

interface WalletInsightsProps {
  wallet: WalletState;
}

export const WalletInsights: React.FC<WalletInsightsProps> = ({ wallet }) => {
  const [hoveredTx, setHoveredTx] = useState<Transaction | null>(null);

  const chartTransactions = useMemo(() => {
    return wallet.transactions.slice(-14);
  }, [wallet.transactions]);

  const maxMagnitude = useMemo(() => {
    const vals = chartTransactions.map((t) => Math.max(t.amount, t.updatedBalance));
    return Math.max(10, ...vals);
  }, [chartTransactions]);

  const totalActivityVolume = wallet.totalAdded + wallet.totalSpent;
  const spentRatio =
    totalActivityVolume > 0 ? (wallet.totalSpent / totalActivityVolume) * 100 : 0;
  const addedRatio =
    totalActivityVolume > 0 ? (wallet.totalAdded / totalActivityVolume) * 100 : 0;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const addedStroke = (addedRatio / 100) * circumference;
  const spentStroke = (spentRatio / 100) * circumference;

  return (
    <section
      id="insights"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F6EF] border-y border-[#E2E1D7]"
    >
      <div className="max-w-[1220px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
              REAL-TIME ANALYTICS
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-[#1A1A1A]">
              Wallet <em className="italic font-normal text-[#034F46]">insights</em>.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-tech text-[#77776F]">
            <span>Added: +{formatCredits(wallet.totalAdded)} CR</span>
            <span aria-hidden="true">·</span>
            <span>Spent: -{formatCredits(wallet.totalSpent)} CR</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1A1A1A] font-medium">
              Balance: {formatCredits(wallet.currentBalance)} CR
            </span>
            <span aria-hidden="true">·</span>
            <span>Txns: {wallet.transactions.length}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Activity Timeline Graph */}
          <div className="lg:col-span-8 wf-card-cream rounded-[28px] p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#034F46]/10 flex items-center justify-center text-[#034F46]">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-editorial text-2xl font-medium text-[#1A1A1A]">
                    Transaction Activity Timeline
                  </h3>
                  <p className="font-body text-xs text-[#77776F]">
                    Live bars for additions, refunds, bookings, and spending
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono-tech text-[11px] text-[#77776F]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#034F46] inline-block" />
                  ADDED / REFUND
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#D9483B] inline-block" />
                  SPENT / BOOKING
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#1A1A1A] inline-block" />
                  INITIAL
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F6EF] border border-[#E2E1D7] p-4 sm:p-5">
              <div className="h-56 w-full flex items-end justify-between gap-2 sm:gap-3 pt-6">
                {chartTransactions.map((tx, idx) => {
                  const barPct = Math.max(
                    10,
                    Math.round((tx.amount / maxMagnitude) * 100)
                  );
                  const isAddition =
                    tx.type === 'CREDIT_ADDITION' || tx.type === 'SESSION_REFUND';
                  const isSpending =
                    tx.type === 'CREDIT_SPENDING' || tx.type === 'SESSION_BOOKING';
                  const barColor = isAddition
                    ? 'bg-[#034F46]'
                    : isSpending
                    ? 'bg-[#D9483B]'
                    : 'bg-[#1A1A1A]';

                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onMouseEnter={() => setHoveredTx(tx)}
                      onFocus={() => setHoveredTx(tx)}
                      onMouseLeave={() => setHoveredTx(null)}
                      onClick={() => setHoveredTx(tx)}
                      aria-label={`${tx.description}: ${
                        isSpending ? '-' : '+'
                      }${formatCredits(tx.amount)} credits`}
                      className="flex-1 h-full flex flex-col items-center justify-end group cursor-pointer focus:outline-none"
                    >
                      <span className="font-mono-tech text-[10px] text-[#77776F] mb-1.5 tabular-nums group-hover:text-[#1A1A1A]">
                        {isSpending ? '-' : '+'}
                        {formatCredits(tx.amount)}
                      </span>
                      <div className="w-full max-w-[34px] h-[140px] flex items-end justify-center">
                        <div
                          style={{ height: `${barPct}%` }}
                          className={`w-full rounded-t-lg transition-all duration-200 ${barColor} group-hover:opacity-85 group-focus-visible:ring-2 group-focus-visible:ring-[#034F46]`}
                        />
                      </div>
                      <span className="font-mono-tech text-[10px] text-[#77776F] mt-2 tabular-nums">
                        #{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E1D7] flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech text-[#77776F]">
                {hoveredTx ? (
                  <>
                    <span className="truncate max-w-[260px] sm:max-w-md font-medium text-[#1A1A1A]">
                      {hoveredTx.id} · {hoveredTx.description}
                    </span>
                    <span className="tabular-nums text-[#034F46]">
                      {hoveredTx.date} · Bal: {formatCredits(hoveredTx.updatedBalance)} CR
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      Showing {chartTransactions.length} recorded{' '}
                      {chartTransactions.length === 1 ? 'entry' : 'entries'}
                    </span>
                    <span>Hover or tap a bar to inspect</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Donut / Circular Progress Visualization */}
          <div className="lg:col-span-4 wf-card-cream rounded-[28px] p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-full bg-[#F6DF78] flex items-center justify-center text-[#1A1A1A]">
                <PieChart className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-medium text-[#1A1A1A]">
                  Flow Breakdown
                </h3>
                <p className="font-body text-xs text-[#77776F]">
                  Additions vs. spending ratio
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center py-4">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg
                  viewBox="0 0 150 150"
                  className="w-full h-full -rotate-90"
                  role="img"
                  aria-label={`Credits added ${formatCredits(
                    wallet.totalAdded
                  )}, credits spent ${formatCredits(wallet.totalSpent)}`}
                >
                  <circle
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke="#EAEAE2"
                    strokeWidth="15"
                  />

                  {totalActivityVolume > 0 && (
                    <>
                      <circle
                        cx="75"
                        cy="75"
                        r={radius}
                        fill="none"
                        stroke="#034F46"
                        strokeWidth="15"
                        strokeDasharray={`${addedStroke} ${circumference}`}
                        strokeLinecap="butt"
                        className="transition-all duration-300"
                      />
                      <circle
                        cx="75"
                        cy="75"
                        r={radius}
                        fill="none"
                        stroke="#D9483B"
                        strokeWidth="15"
                        strokeDasharray={`${spentStroke} ${circumference}`}
                        strokeDashoffset={-addedStroke}
                        strokeLinecap="butt"
                        className="transition-all duration-300"
                      />
                    </>
                  )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#77776F]">
                    NET BALANCE
                  </span>
                  <span className="font-editorial text-3xl font-medium text-[#1A1A1A] tabular-nums mt-0.5">
                    {formatCredits(wallet.currentBalance)}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#034F46] font-semibold">
                    CREDITS
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#E2E1D7] font-mono-tech text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#1A1A1A]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#034F46]" />
                  Additions &amp; Refunds
                </span>
                <span className="tabular-nums font-semibold text-[#034F46]">
                  +{formatCredits(wallet.totalAdded)} ({Math.round(addedRatio)}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#1A1A1A]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D9483B]" />
                  Spending &amp; Bookings
                </span>
                <span className="tabular-nums font-semibold text-[#D9483B]">
                  -{formatCredits(wallet.totalSpent)} ({Math.round(spentRatio)}%)
                </span>
              </div>
              <div className="flex items-center justify-between text-[#77776F]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EAEAE2] border border-[#77776F]/30" />
                  Initial Allocation
                </span>
                <span className="tabular-nums font-medium">
                  {formatCredits(wallet.initialBalance)} CR
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
