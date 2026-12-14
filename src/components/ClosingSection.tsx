import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface ClosingSectionProps {
  onOpenWallet: () => void;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({ onOpenWallet }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.closing-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-[#034F46] text-[#FFFFEB] py-24 sm:py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      <div className="max-w-[1040px] mx-auto text-center space-y-7">
        <p className="closing-reveal font-mono-tech text-[11px] tracking-[0.2em] text-[#F6DF78]">
          CREDIT WALLET
        </p>

        <h2 className="closing-reveal font-editorial text-[clamp(3rem,7.5vw,6.25rem)] leading-[0.95] tracking-[-0.025em] text-[#FFFFEB] text-balance">
          Every credit.
          <br />
          Accounted <em className="italic font-normal text-[#F6DF78]">for</em>.
        </h2>

        <p className="closing-reveal font-body text-base sm:text-xl text-[#FFFFEB]/80 max-w-xl mx-auto leading-relaxed">
          Simple management. Complete transparency. Total control.
        </p>

        <div className="closing-reveal pt-3">
          <button
            type="button"
            onClick={onOpenWallet}
            className="wf-btn-lavender rounded-full px-8 py-4 font-mono-tech text-xs font-semibold tracking-[0.14em] text-[#1A1A1A] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>OPEN YOUR WALLET</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
