import React from 'react';
import {
  Wallet,
  Plus,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import type { WalletState } from '../types/wallet';
import { formatCredits } from '../utils/walletService';

interface WalletDashboardProps {
  wallet: WalletState;
  onOpenAddModal: () => void;
  onOpenSpendModal: () => void;
}

export const WalletDashboard: React.FC<WalletDashboardProps> = ({
  wallet,
  onOpenAddModal,
  onOpenSpendModal,
}) => {
  const stats = [
    {
      label: 'Current Balance',
      value: `${formatCredits(wallet.currentBalance)} CR`,
      detail: `Initial: ${formatCredits(wallet.initialBalance)} CR`,
      icon: Wallet,
      valueClass: 'text-[#1A1A1A]',
      iconClass: 'text-[#034F46]',
    },
    {
      label: 'Total Credits Added',
      value: `+${formatCredits(wallet.totalAdded)} CR`,
      detail: 'Cumulative inflows',
      icon: ArrowUpRight,
      valueClass: 'text-[#034F46]',
      iconClass: 'text-[#034F46]',
    },
    {
      label: 'Total Credits Spent',
      value: `-${formatCredits(wallet.totalSpent)} CR`,
      detail: 'Cumulative outflows',
      icon: ArrowDownRight,
      valueClass: 'text-[#D9483B]',
      iconClass: 'text-[#D9483B]',
    },
    {
      label: 'Total Transactions',
      value: String(wallet.transactions.length),
      detail: 'Recorded ledger entries',
      icon: Receipt,
      valueClass: 'text-[#1A1A1A]',
      iconClass: 'text-[#034F46]',
    },
  ];

  return (
    <section
      id="wallet"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FFFFEB]"
    >
      <div className="max-w-[1220px] mx-auto">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
              LIVE DIGITAL WALLET
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.03] tracking-tight text-[#1A1A1A] text-balance">
              Your digital <em className="italic font-normal text-[#034F46]">wallet</em>.
            </h2>
            <p className="font-body text-[#77776F] text-base sm:text-lg mt-2.5">
              Everything about your credits, in one place.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#034F46] bg-[#F7F6EF] border border-[#E2E1D7] rounded-full px-4 py-2 self-start md:self-auto">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>LEDGER RECONCILED</span>
          </div>
        </div>

        {/* Main Deep Forest Green Wallet Balance Card */}
        <div className="wf-card-green rounded-[32px] p-6 sm:p-10 mb-8 sm:mb-10 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#FFFFEB]/10 border border-[#FFFFEB]/20 flex items-center justify-center text-[#FFFFEB]">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#FFFFEB]/75">
                    AVAILABLE BALANCE
                  </p>
                  <p className="font-mono-tech text-xs text-[#F0D7FF] mt-0.5">
                    {wallet.profile.walletId} · {wallet.profile.displayName}
                  </p>
                </div>
              </div>

              <div className="flex items-baseline gap-3.5 pt-2 flex-wrap">
                <span
                  data-testid="dashboard-balance"
                  className="font-editorial text-6xl sm:text-7xl lg:text-[80px] font-medium tracking-tight text-[#FFFFEB] leading-none tabular-nums"
                >
                  {formatCredits(wallet.currentBalance)}
                </span>
                <span className="font-mono-tech text-sm sm:text-base tracking-[0.2em] font-semibold text-[#FFA946]">
                  CREDITS
                </span>
              </div>

              <p className="font-mono-tech text-xs text-[#FFFFEB]/75">
                {formatCredits(wallet.initialBalance)} Initial +{' '}
                {formatCredits(wallet.totalAdded)} Added −{' '}
                {formatCredits(wallet.totalSpent)} Spent ={' '}
                <span className="text-[#F0D7FF] font-semibold">
                  {formatCredits(wallet.currentBalance)} Credits
                </span>
              </p>
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={onOpenAddModal}
                className="wf-btn-lavender font-mono-tech text-xs font-semibold tracking-[0.14em] px-7 py-4 rounded-full inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ADD CREDITS</span>
              </button>

              <button
                type="button"
                onClick={onOpenSpendModal}
                className="bg-transparent hover:bg-[#FFFFEB]/10 text-[#FFFFEB] border border-[#FFFFEB]/30 font-mono-tech text-xs font-semibold tracking-[0.14em] px-7 py-4 rounded-full transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Minus className="w-4 h-4 text-[#FFA946]" />
                <span>SPEND CREDITS</span>
              </button>
            </div>
          </div>
        </div>

        {/* Four Compact Editorial Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="wf-card rounded-[24px] p-5 sm:p-6 transition-colors hover:border-[#034F46]/35"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#77776F]">
                    {stat.label}
                  </span>
                  <Icon className={`w-4 h-4 ${stat.iconClass} shrink-0`} />
                </div>
                <p
                  className={`font-mono-tech text-2xl sm:text-[26px] font-semibold tracking-tight tabular-nums ${stat.valueClass}`}
                >
                  {stat.value}
                </p>
                <p className="font-body text-xs text-[#77776F] mt-1.5">{stat.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
