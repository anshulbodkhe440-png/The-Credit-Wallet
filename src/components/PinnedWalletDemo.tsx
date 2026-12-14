import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDownRight, CheckCircle2, CircleDot } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface DemoStage {
  step: string;
  title: string;
  subtitle: string;
  targetBalance: number;
  deltaLabel: string;
  deltaTone: 'neutral' | 'positive' | 'negative' | 'complete';
  visibleTxCount: number;
}

const DEMO_STAGES: DemoStage[] = [
  {
    step: 'STAGE 01',
    title: 'Every wallet begins cleanly.',
    subtitle:
      'Every new account initializes with a deterministic 10-credit starting allocation—recorded immediately as your first ledger entry.',
    targetBalance: 10,
    deltaLabel: '10 CREDITS INITIALIZED',
    deltaTone: 'neutral',
    visibleTxCount: 1,
  },
  {
    step: 'STAGE 02',
    title: 'Add credits with instant clarity.',
    subtitle:
      'Top up your balance effortlessly. Adding +20 credits updates your available balance from 10 to 30 in real time.',
    targetBalance: 30,
    deltaLabel: '+20 CREDITS ADDED',
    deltaTone: 'positive',
    visibleTxCount: 2,
  },
  {
    step: 'STAGE 03',
    title: 'Spend intentionally, never blindly.',
    subtitle:
      'Every expense requires a clear purpose and validates against your real balance—deducting 5 credits from 30 down to 25.',
    targetBalance: 25,
    deltaLabel: '-5 CREDITS SPENT',
    deltaTone: 'negative',
    visibleTxCount: 3,
  },
  {
    step: 'STAGE 04',
    title: 'Three entries. Zero ambiguity.',
    subtitle:
      'Every transaction remains visible with previous and updated balance snapshots. 10 + 20 − 5 always equals 25 credits.',
    targetBalance: 25,
    deltaLabel: 'LEDGER RECONCILED · 25 CREDITS',
    deltaTone: 'complete',
    visibleTxCount: 3,
  },
];

const DEMO_LEDGER = [
  {
    id: 'DEMO-001',
    label: 'Initial Wallet Allocation',
    type: 'INITIAL' as const,
    delta: '10',
    bal: '10 CR',
  },
  {
    id: 'DEMO-002',
    label: 'Simulated Credit Top-Up',
    type: 'ADD' as const,
    delta: '+20',
    bal: '30 CR',
  },
  {
    id: 'DEMO-003',
    label: 'Cloud Workspace Usage',
    type: 'SPEND' as const,
    delta: '-5',
    bal: '25 CR',
  },
];

export const PinnedWalletDemo: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [displayBalance, setDisplayBalance] = useState(10);
  const balanceObjRef = useRef({ val: 10 });
  const stageRef = useRef(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: '+=240%',
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              let nextStage = 0;
              if (p >= 0.72) nextStage = 3;
              else if (p >= 0.46) nextStage = 2;
              else if (p >= 0.2) nextStage = 1;
              else nextStage = 0;

              if (nextStage !== stageRef.current) {
                stageRef.current = nextStage;
                setActiveStage(nextStage);
              }
            },
          },
        });

        // Smooth scrubbed balance progression: 10 -> 30 -> 25
        tl.to(balanceObjRef.current, {
          val: 10,
          duration: 0.2,
          ease: 'none',
          onUpdate: () => setDisplayBalance(Math.round(balanceObjRef.current.val)),
        })
          .to(balanceObjRef.current, {
            val: 30,
            duration: 0.26,
            ease: 'power2.out',
            onUpdate: () => setDisplayBalance(Math.round(balanceObjRef.current.val)),
          })
          .to(balanceObjRef.current, {
            val: 25,
            duration: 0.26,
            ease: 'power2.out',
            onUpdate: () => setDisplayBalance(Math.round(balanceObjRef.current.val)),
          })
          .to(balanceObjRef.current, {
            val: 25,
            duration: 0.28,
            ease: 'none',
            onUpdate: () => setDisplayBalance(Math.round(balanceObjRef.current.val)),
          });
      }, containerRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const handleManualStageSelect = (idx: number) => {
    setActiveStage(idx);
    stageRef.current = idx;
    setDisplayBalance(DEMO_STAGES[idx].targetBalance);
  };

  const current = DEMO_STAGES[activeStage];

  return (
    <section
      ref={containerRef}
      id="how-it-works"
      className="min-h-screen bg-[#F7F6EF] border-y border-[#E2E1D7] py-16 md:py-0 flex items-center overflow-hidden"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Explanatory Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.16em]">
              <span className="text-[#034F46] font-semibold">INTERACTIVE WALKTHROUGH</span>
              <span aria-hidden="true" className="text-[#77776F]/50">·</span>
              <span className="text-[#77776F]">DEMO SIMULATION ONLY</span>
            </div>

            <div className="space-y-4 min-h-[170px] sm:min-h-[190px]">
              <p className="font-mono-tech text-xs tracking-[0.16em] text-[#034F46] font-semibold">
                {current.step}
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.04] tracking-tight text-[#1A1A1A] text-balance">
                {current.title}
              </h2>
              <p className="font-body text-base sm:text-lg text-[#77776F] leading-relaxed max-w-xl">
                {current.subtitle}
              </p>
            </div>

            {/* Stage Selector Progress Indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {DEMO_STAGES.map((stage, idx) => {
                const isActive = idx === activeStage;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => handleManualStageSelect(idx)}
                    className={`text-left rounded-2xl p-3 border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#034F46] text-[#FFFFEB] border-[#034F46]'
                        : 'bg-[#FFFFEB] text-[#77776F] border-[#E2E1D7] hover:border-[#034F46]/40 hover:text-[#1A1A1A]'
                    }`}
                  >
                    <span className="font-mono-tech text-[10px] tracking-[0.14em] block">
                      {stage.step}
                    </span>
                    <span className="font-mono-tech text-xs font-semibold mt-1 block tabular-nums">
                      {stage.targetBalance} CR
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Pinned Deep Forest Green Wallet Demonstration Visual */}
          <div className="lg:col-span-6">
            <div className="wf-card-green rounded-[32px] p-6 sm:p-9 space-y-6 relative overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#FFFFEB]/15">
                <div>
                  <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#FFFFEB]/65 block">
                    DEMONSTRATION WALLET
                  </span>
                  <span className="font-mono-tech text-xs text-[#F6DF78] mt-1 block">
                    CW-DEMO-PREVIEW
                  </span>
                </div>

                <span
                  className={`font-mono-tech text-[11px] tracking-[0.1em] px-3 py-1.5 rounded-full whitespace-nowrap ${
                    current.deltaTone === 'positive'
                      ? 'bg-[#F6DF78] text-[#1A1A1A] font-semibold'
                      : current.deltaTone === 'negative'
                      ? 'bg-[#FFA946] text-[#1A1A1A] font-semibold'
                      : 'bg-[#FFFFEB]/12 text-[#FFFFEB]'
                  }`}
                >
                  {current.deltaLabel}
                </span>
              </div>

              {/* Animated Balance Readout */}
              <div className="py-2">
                <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#FFFFEB]/65 mb-2">
                  SIMULATED BALANCE
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="font-editorial text-6xl sm:text-7xl font-medium tracking-tight text-[#FFFFEB] tabular-nums leading-none">
                    {displayBalance}
                  </span>
                  <span className="font-mono-tech text-sm tracking-[0.18em] text-[#FFA946] font-semibold">
                    CREDITS
                  </span>
                </div>
              </div>

              {/* Progressive Demo Transaction History */}
              <div className="pt-4 border-t border-[#FFFFEB]/15 space-y-2.5">
                <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.14em] text-[#FFFFEB]/60 pb-1">
                  <span>DEMO TRANSACTION FEED</span>
                  <span>{current.visibleTxCount} OF 3 ENTRIES</span>
                </div>

                {DEMO_LEDGER.slice(0, current.visibleTxCount).map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-2xl bg-[#FFFFEB]/[0.07] border border-[#FFFFEB]/10 px-4 py-3 flex items-center justify-between gap-3 transition-all duration-300"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {tx.type === 'ADD' && (
                        <ArrowUpRight className="w-4 h-4 text-[#F6DF78] shrink-0" />
                      )}
                      {tx.type === 'SPEND' && (
                        <ArrowDownRight className="w-4 h-4 text-[#FFA946] shrink-0" />
                      )}
                      {tx.type === 'INITIAL' && (
                        <CircleDot className="w-4 h-4 text-[#FFFFEB]/70 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-body text-xs sm:text-sm font-medium text-[#FFFFEB] truncate">
                          {tx.label}
                        </p>
                        <p className="font-mono-tech text-[10px] text-[#FFFFEB]/60">
                          {tx.id} · Bal {tx.bal}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`font-mono-tech text-xs sm:text-sm font-semibold tabular-nums shrink-0 ${
                        tx.type === 'ADD'
                          ? 'text-[#F6DF78]'
                          : tx.type === 'SPEND'
                          ? 'text-[#FFA946]'
                          : 'text-[#FFFFEB]'
                      }`}
                    >
                      {tx.delta} CR
                    </span>
                  </div>
                ))}

                {activeStage === 3 && (
                  <div className="flex items-center gap-2 pt-2 font-mono-tech text-[11px] text-[#F6DF78]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>10 Initial + 20 Added − 5 Spent = 25 Credits Verified</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
