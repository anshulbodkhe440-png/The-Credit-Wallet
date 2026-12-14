import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, ArrowDownRight, Wallet } from 'lucide-react';
import type { WalletState } from '../types/wallet';
import { STUDENT_ROLL_NUMBER, formatCredits } from '../utils/walletService';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  wallet: WalletState;
  onExploreWallet: () => void;
  onSeeHowItWorks: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  wallet,
  onExploreWallet,
  onSeeHowItWorks,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);
  const balanceValueRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Gentle entrance on initial mount
        gsap.from('.hero-stagger', {
          y: 22,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        // Animation A — Scroll-linked Hero Typography + Curved SVG TextPath + Wallet Card Scale
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.85,
          },
        });

        if (headingRef.current) {
          heroTl.to(
            headingRef.current,
            {
              y: -54,
              ease: 'none',
            },
            0
          );
        }

        if (subtitleRef.current) {
          heroTl.to(
            subtitleRef.current,
            {
              opacity: 0.25,
              y: -26,
              ease: 'none',
            },
            0
          );
        }

        if (textPathRef.current) {
          heroTl.fromTo(
            textPathRef.current,
            { attr: { startOffset: '2%' } },
            { attr: { startOffset: '-28%' }, ease: 'none' },
            0
          );
        }

        if (previewCardRef.current) {
          gsap.fromTo(
            previewCardRef.current,
            { scale: 0.88, y: 24 },
            {
              scale: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: previewCardRef.current,
                start: 'top 92%',
                end: 'top 38%',
                scrub: 0.75,
              },
            }
          );
        }

        if (balanceValueRef.current) {
          gsap.fromTo(
            balanceValueRef.current,
            { opacity: 0.72, y: 8 },
            {
              opacity: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: previewCardRef.current,
                start: 'top 88%',
                end: 'top 42%',
                scrub: 0.75,
              },
            }
          );
        }
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative bg-[#FFFFEB] text-[#1A1A1A] pt-28 sm:pt-36 pb-16 sm:pb-24 overflow-hidden wf-subtle-grid"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Kicker + Roll Number */}
        <div className="hero-stagger flex flex-wrap items-center justify-center gap-3 text-center mb-6 sm:mb-8">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#77776F]">
            DIGITAL CREDIT LEDGER
          </span>
          <span aria-hidden="true" className="text-[#77776F]/50">·</span>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#034F46] font-semibold">
            ROLL NO: {STUDENT_ROLL_NUMBER}
          </span>
        </div>

        {/* Main Editorial EB Garamond Heading */}
        <div ref={headingRef} className="hero-stagger text-center max-w-4xl mx-auto">
          <h1 className="font-editorial text-[clamp(3.25rem,8vw,6.75rem)] leading-[0.95] tracking-[-0.025em] text-[#1A1A1A] text-balance">
            Your <em className="italic font-normal text-[#034F46]">credits</em>.
            <br />
            Your <em className="italic font-normal">control</em>.
          </h1>
        </div>

        {/* Supporting Prose */}
        <p
          ref={subtitleRef}
          className="hero-stagger font-body text-base sm:text-xl text-[#77776F] text-center max-w-2xl mx-auto mt-6 sm:mt-8 leading-relaxed"
        >
          A simpler way to manage your digital credits. Every addition, every expense,
          every transaction — beautifully organised.
        </p>

        {/* Primary & Secondary Editorial CTAs */}
        <div className="hero-stagger flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 mt-8 sm:mt-10">
          <button
            type="button"
            onClick={onExploreWallet}
            className="w-full sm:w-auto wf-btn-lavender rounded-full px-8 py-4 font-mono-tech text-xs font-semibold tracking-[0.14em] text-[#1A1A1A] cursor-pointer whitespace-nowrap"
          >
            EXPLORE YOUR WALLET
          </button>
          <button
            type="button"
            onClick={onSeeHowItWorks}
            className="w-full sm:w-auto wf-btn-outline rounded-full px-8 py-4 font-mono-tech text-xs font-medium tracking-[0.14em] text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>SEE HOW IT WORKS</span>
            <ArrowDown className="w-3.5 h-3.5 text-[#034F46]" />
          </button>
        </div>
      </div>

      {/* Signature Wispr-Inspired Curved SVG textPath Band */}
      <div className="mt-12 sm:mt-16 w-full overflow-hidden select-none pointer-events-none">
        <svg
          viewBox="0 0 1440 150"
          className="w-full h-[90px] sm:h-[130px] overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <path
              id="credit-wallet-hero-curve"
              d="M -120 92 Q 260 18, 720 82 T 1560 72"
              fill="none"
            />
          </defs>
          <path
            d="M -120 92 Q 260 18, 720 82 T 1560 72"
            fill="none"
            stroke="#EAEAE2"
            strokeWidth="1"
          />
          <text
            fill="#034F46"
            className="font-mono-tech text-[13px] sm:text-[15px] tracking-[0.22em] font-medium"
          >
            <textPath
              ref={textPathRef}
              href="#credit-wallet-hero-curve"
              startOffset="2%"
            >
              TRACK YOUR CREDITS • MANAGE YOUR BALANCE • EVERY TRANSACTION MATTERS •
              TRACK YOUR CREDITS • MANAGE YOUR BALANCE • EVERY TRANSACTION MATTERS •
            </textPath>
          </text>
        </svg>
      </div>

      {/* Topmost Showcase Area: Greenish Card Artwork + Live Gradual-Reveal Wallet Preview Card */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-6">
        <div
          ref={previewCardRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch will-change-transform"
        >
          {/* Topmost Greenish Frosted Card Showcase Image (User Attachment 1) */}
          <div className="lg:col-span-7 rounded-[28px] overflow-hidden border border-[#E2E1D7] bg-[#F7F6EF] relative min-h-[260px] sm:min-h-[340px] shadow-sm">
            <img
              src="/assets/aistudio/Screenshot_2026-12-14_at_3.09.10_PM_8219eb06.png"
              alt="Frosted mint green everyday credit card illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-auto bg-[#FFFFEB]/90 backdrop-blur-md border border-[#E2E1D7] rounded-2xl px-4 py-2.5 flex items-center gap-3">
              <img
                src="/assets/aistudio/Gemini_Generated_Image_mqg21tmqg21tmqg2_fb9b4b1c.png"
                alt="Credit Wallet 3D Icon"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-lg object-cover shrink-0"
              />
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#77776F]">
                  CREDIT WALLET EDITION
                </p>
                <p className="font-body text-xs font-semibold text-[#1A1A1A]">
                  Real-time digital credit ledger
                </p>
              </div>
            </div>
          </div>

          {/* Live Gradual-Reveal Wallet Preview Card (Connected to Real App State) */}
          <div className="lg:col-span-5 wf-card-green rounded-[28px] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#FFFFEB]/15">
              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#FFFFEB]/70">
                  LIVE WALLET PREVIEW
                </p>
                <p className="font-mono-tech text-xs text-[#F6DF78] mt-1">
                  {wallet.profile.walletId}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#FFFFEB]/10 border border-[#FFFFEB]/20 flex items-center justify-center text-[#FFFFEB] shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
            </div>

            <div ref={balanceValueRef} className="py-6 sm:py-8">
              <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#FFFFEB]/70 mb-2">
                AVAILABLE BALANCE
              </p>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-editorial text-5xl sm:text-6xl font-medium tracking-tight text-[#FFFFEB] tabular-nums leading-none">
                  {formatCredits(wallet.currentBalance, true)}
                </span>
                <span className="font-mono-tech text-xs tracking-[0.18em] text-[#FFA946] font-semibold">
                  CREDITS
                </span>
              </div>
              <p className="font-mono-tech text-[11px] text-[#FFFFEB]/65 mt-3">
                HOLDER: {wallet.profile.displayName.toUpperCase()} · ROLL {STUDENT_ROLL_NUMBER}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-5 border-t border-[#FFFFEB]/15 font-mono-tech">
              <div className="rounded-2xl bg-[#FFFFEB]/[0.07] p-3">
                <span className="flex items-center gap-1 text-[10px] text-[#FFFFEB]/70">
                  <ArrowUpRight className="w-3 h-3 text-[#F6DF78]" />
                  ADDED
                </span>
                <span className="text-sm sm:text-base font-semibold text-[#FFFFEB] tabular-nums mt-1 block">
                  +{formatCredits(wallet.totalAdded)}
                </span>
              </div>
              <div className="rounded-2xl bg-[#FFFFEB]/[0.07] p-3">
                <span className="flex items-center gap-1 text-[10px] text-[#FFFFEB]/70">
                  <ArrowDownRight className="w-3 h-3 text-[#FFA946]" />
                  SPENT
                </span>
                <span className="text-sm sm:text-base font-semibold text-[#FFFFEB] tabular-nums mt-1 block">
                  -{formatCredits(wallet.totalSpent)}
                </span>
              </div>
              <div className="rounded-2xl bg-[#FFFFEB]/[0.07] p-3">
                <span className="text-[10px] text-[#FFFFEB]/70 block">TXNS</span>
                <span className="text-sm sm:text-base font-semibold text-[#FFFFEB] tabular-nums mt-1 block">
                  {wallet.transactions.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
