import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDownRight, ShieldCheck, Layers } from 'lucide-react';
import type { WalletState } from '../types/wallet';
import { formatCredits } from '../utils/walletService';

gsap.registerPlugin(ScrollTrigger);

interface FeatureShowcaseProps {
  wallet: WalletState;
  onOpenWallet: () => void;
}

interface FeatureItem {
  num: string;
  label: string;
  shortDesc: string;
  detailHeading: string;
  detailCopy: string;
  metricLabel: string;
  metricValue: string;
}

const FEATURES: FeatureItem[] = [
  {
    num: '01',
    label: 'LIVE BALANCE',
    shortDesc: 'See your available credits instantly.',
    detailHeading: 'Instant clarity at a glance.',
    detailCopy:
      'Your real balance recalculates automatically after every credit addition or deduction, keeping your exact purchasing power visible everywhere.',
    metricLabel: 'ACCOUNTING ENGINE',
    metricValue: '0.00ms Drift',
  },
  {
    num: '02',
    label: 'SMART TRANSACTIONS',
    shortDesc: 'Track every addition and expense.',
    detailHeading: 'Purpose-driven credit movements.',
    detailCopy:
      'Add simulated credits with quick presets or custom amounts, and record every spending action with mandatory descriptions and overdraft protection.',
    metricLabel: 'VALIDATION GUARD',
    metricValue: 'Zero Overdraft',
  },
  {
    num: '03',
    label: 'COMPLETE HISTORY',
    shortDesc: 'Every transaction remains organised.',
    detailHeading: 'Searchable, sortable audit trail.',
    detailCopy:
      'Filter by additions or spending, search by transaction ID or description, and inspect before-and-after balance snapshots on every single row.',
    metricLabel: 'SNAPSHOT FIELDS',
    metricValue: '9 Data Points',
  },
  {
    num: '04',
    label: 'TOTAL CONTROL',
    shortDesc: 'Manage your credits with confidence.',
    detailHeading: 'Local persistence & instant reset.',
    detailCopy:
      'Your entire credit ledger persists safely across refreshes in browser localStorage, with one-click display name editing and clean wallet reset.',
    metricLabel: 'PERSISTENCE',
    metricValue: '100% Local',
  },
];

export const FeatureShowcase: React.FC<FeatureShowcaseProps> = ({
  wallet,
  onOpenWallet,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=220%',
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            let idx = 0;
            if (p >= 0.75) idx = 3;
            else if (p >= 0.5) idx = 2;
            else if (p >= 0.25) idx = 1;
            else idx = 0;

            if (idx !== activeIndexRef.current) {
              activeIndexRef.current = idx;
              setActiveIndex(idx);
            }
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const currentFeature = FEATURES[activeIndex];

  return (
    <section
      ref={sectionRef}
      className="min-h-screen bg-[#F7F6EF] border-b border-[#E2E1D7] py-16 lg:py-0 flex items-center overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-10 lg:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
              PRODUCT ARCHITECTURE
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.04] tracking-tight text-[#1A1A1A]">
              Designed for <em className="italic font-normal text-[#034F46]">effortless</em> precision.
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenWallet}
            className="wf-btn-lavender rounded-full px-6 py-3 font-mono-tech text-xs font-semibold tracking-[0.12em] text-[#1A1A1A] self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            LAUNCH LIVE WALLET
          </button>
        </div>

        {/* Three-Part Wispr Flow Feature Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* LEFT: Vertical List of Wallet Features */}
          <div className="lg:col-span-4 space-y-2.5">
            {FEATURES.map((feat, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={feat.num}
                  type="button"
                  onClick={() => {
                    activeIndexRef.current = idx;
                    setActiveIndex(idx);
                  }}
                  className={`w-full text-left rounded-2xl p-4 border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-[#034F46] text-[#FFFFEB] border-[#034F46] shadow-md'
                      : 'bg-[#FFFFEB] text-[#1A1A1A] border-[#E2E1D7] hover:border-[#034F46]/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono-tech text-xs font-semibold ${
                        isSelected ? 'text-[#F6DF78]' : 'text-[#034F46]'
                      }`}
                    >
                      {feat.num}
                    </span>
                    <span className="font-mono-tech text-xs font-semibold tracking-[0.12em]">
                      {feat.label}
                    </span>
                  </div>
                  <p
                    className={`font-body text-sm mt-1.5 ${
                      isSelected ? 'text-[#FFFFEB]/85' : 'text-[#77776F]'
                    }`}
                  >
                    {feat.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* CENTER: Large Pinned Animated Wallet Interface Preview */}
          <div className="lg:col-span-4">
            <div className="wf-card-cream rounded-[32px] p-6 sm:p-7 space-y-5 relative overflow-hidden">
              {/* Top 3D CW Glass Icon Header */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E2E1D7]">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_mqg21tmqg21tmqg2_fb9b4b1c.png"
                    alt="Credit Wallet 3D Glass Mark"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-2xl object-cover border border-[#1A1A1A]/10 shrink-0"
                  />
                  <div>
                    <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#77776F]">
                      FEATURE {currentFeature.num}
                    </p>
                    <p className="font-mono-tech text-xs font-semibold text-[#034F46]">
                      {currentFeature.label}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tech text-[10px] text-[#77776F]">
                  LIVE VIEW
                </span>
              </div>

              {/* Dynamic Preview Body per Feature */}
              {activeIndex === 0 && (
                <div className="py-4 space-y-4">
                  <div className="rounded-2xl bg-[#034F46] text-[#FFFFEB] p-5">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#FFFFEB]/70 block">
                      AVAILABLE BALANCE
                    </span>
                    <p className="font-editorial text-5xl font-medium tabular-nums mt-1">
                      {formatCredits(wallet.currentBalance, true)}
                    </p>
                    <span className="font-mono-tech text-[11px] text-[#FFA946] tracking-[0.14em] mt-1 block">
                      CREDITS READY
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-mono-tech text-xs text-[#77776F] px-1">
                    <span>Wallet ID</span>
                    <span className="text-[#1A1A1A] font-medium">
                      {wallet.profile.walletId}
                    </span>
                  </div>
                </div>
              )}

              {activeIndex === 1 && (
                <div className="py-4 space-y-3">
                  <div className="rounded-2xl bg-[#F7F6EF] border border-[#E2E1D7] p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ArrowUpRight className="w-4 h-4 text-[#034F46]" />
                      <span className="font-body text-sm font-medium text-[#1A1A1A]">
                        Total Credits Added
                      </span>
                    </div>
                    <span className="font-mono-tech text-sm font-semibold text-[#034F46] tabular-nums">
                      +{formatCredits(wallet.totalAdded)} CR
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[#F7F6EF] border border-[#E2E1D7] p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ArrowDownRight className="w-4 h-4 text-[#D9483B]" />
                      <span className="font-body text-sm font-medium text-[#1A1A1A]">
                        Total Credits Spent
                      </span>
                    </div>
                    <span className="font-mono-tech text-sm font-semibold text-[#D9483B] tabular-nums">
                      -{formatCredits(wallet.totalSpent)} CR
                    </span>
                  </div>
                </div>
              )}

              {activeIndex === 2 && (
                <div className="py-3 space-y-2.5">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#77776F] px-1">
                    <span>RECENT ENTRIES</span>
                    <span>{wallet.transactions.length} RECORDED</span>
                  </div>
                  {wallet.transactions
                    .slice(-3)
                    .reverse()
                    .map((tx) => (
                      <div
                        key={tx.id}
                        className="rounded-2xl bg-[#F7F6EF] border border-[#E2E1D7] px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-body text-xs font-medium text-[#1A1A1A] truncate">
                            {tx.description}
                          </p>
                          <p className="font-mono-tech text-[10px] text-[#77776F]">
                            {tx.id}
                          </p>
                        </div>
                        <span
                          className={`font-mono-tech text-xs font-semibold tabular-nums shrink-0 ${
                            tx.type === 'CREDIT_SPENDING'
                              ? 'text-[#D9483B]'
                              : 'text-[#034F46]'
                          }`}
                        >
                          {tx.type === 'CREDIT_SPENDING' ? '-' : '+'}
                          {formatCredits(tx.amount)} CR
                        </span>
                      </div>
                    ))}
                </div>
              )}

              {activeIndex === 3 && (
                <div className="py-4 space-y-3.5">
                  <div className="rounded-2xl bg-[#F6DF78]/55 border border-[#1A1A1A]/10 p-4 space-y-2">
                    <div className="flex items-center gap-2 font-mono-tech text-xs font-semibold text-[#1A1A1A]">
                      <ShieldCheck className="w-4 h-4 text-[#034F46]" />
                      <span>RECONCILIATION FORMULA</span>
                    </div>
                    <p className="font-mono-tech text-xs text-[#1A1A1A]/85 leading-relaxed">
                      {formatCredits(wallet.initialBalance)} Initial +{' '}
                      {formatCredits(wallet.totalAdded)} Added −{' '}
                      {formatCredits(wallet.totalSpent)} Spent ={' '}
                      <strong>{formatCredits(wallet.currentBalance)} CR</strong>
                    </p>
                  </div>
                  <div className="flex items-center justify-between font-mono-tech text-xs text-[#77776F] px-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#034F46]" />
                      Holder
                    </span>
                    <span className="text-[#1A1A1A] font-medium">
                      {wallet.profile.displayName}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Changing Editorial Description of Selected Feature */}
          <div className="lg:col-span-4 space-y-5">
            <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#034F46] font-semibold block">
              {currentFeature.num} — {currentFeature.label}
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl leading-[1.1] text-[#1A1A1A]">
              {currentFeature.detailHeading}
            </h3>
            <p className="font-body text-base text-[#77776F] leading-relaxed">
              {currentFeature.detailCopy}
            </p>
            <div className="pt-4 border-t border-[#E2E1D7] flex items-center justify-between">
              <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F]">
                {currentFeature.metricLabel}
              </span>
              <span className="font-mono-tech text-sm font-semibold text-[#034F46]">
                {currentFeature.metricValue}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
