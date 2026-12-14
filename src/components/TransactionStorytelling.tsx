import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDownRight, CircleDot } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface StoryCard {
  id: string;
  date: string;
  title: string;
  category: string;
  type: 'INITIAL' | 'ADD' | 'SPEND';
  amount: string;
  balanceAfter: string;
}

const STORY_CARDS: StoryCard[] = [
  {
    id: 'CW-EX-1041',
    date: '09:00 AM',
    title: 'Initial Wallet Allocation',
    category: 'Account Setup',
    type: 'INITIAL',
    amount: '10.00',
    balanceAfter: '10.00 CR',
  },
  {
    id: 'CW-EX-1042',
    date: '10:15 AM',
    title: 'Studio Credit Deposit',
    category: 'Credit Addition',
    type: 'ADD',
    amount: '+25.00',
    balanceAfter: '35.00 CR',
  },
  {
    id: 'CW-EX-1043',
    date: '01:40 PM',
    title: 'Cloud Inference Batch',
    category: 'Credit Spending',
    type: 'SPEND',
    amount: '-8.50',
    balanceAfter: '26.50 CR',
  },
  {
    id: 'CW-EX-1044',
    date: '04:05 PM',
    title: 'Bonus Milestone Credit',
    category: 'Credit Addition',
    type: 'ADD',
    amount: '+15.00',
    balanceAfter: '41.50 CR',
  },
  {
    id: 'CW-EX-1045',
    date: '06:22 PM',
    title: 'Asset Export License',
    category: 'Credit Spending',
    type: 'SPEND',
    amount: '-6.50',
    balanceAfter: '35.00 CR',
  },
];

export const TransactionStorytelling: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const track = trackRef.current;
        const section = sectionRef.current;
        if (!track || !section) return;

        const getScrollDistance = () => {
          return Math.max(0, track.scrollWidth - window.innerWidth + 120);
        };

        const tween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(800, getScrollDistance() * 1.1)}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        gsap.from('.story-card-item', {
          opacity: 0.35,
          y: 20,
          stagger: 0.12,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            end: 'top 25%',
            scrub: 0.5,
          },
        });

        return () => {
          tween.kill();
        };
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-[#FFFFEB] py-20 md:py-0 md:min-h-screen flex flex-col justify-center overflow-hidden border-b border-[#E2E1D7]"
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 w-full mb-10 md:mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-3">
              TRANSACTION STORYTELLING · ILLUSTRATIVE FLOW
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] leading-[1.03] tracking-tight text-[#1A1A1A] text-balance">
              Every movement, <em className="italic font-normal text-[#034F46]">told in sequence</em>.
            </h2>
          </div>
          <p className="font-body text-sm sm:text-base text-[#77776F] max-w-md">
            Scroll to follow how additions and expenses flow sequentially across a
            transparent credit timeline.
          </p>
        </div>
      </div>

      {/* Desktop Horizontal Track / Mobile Vertical Stack */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div
          ref={trackRef}
          className="flex flex-col md:flex-row gap-5 md:gap-6 md:w-max md:pl-[max(1rem,calc((100vw-1220px)/2))]"
        >
          {STORY_CARDS.map((card, index) => {
            const isAdd = card.type === 'ADD';
            const isSpend = card.type === 'SPEND';

            return (
              <article
                key={card.id}
                className="story-card-item wf-card rounded-[28px] p-6 sm:p-7 w-full md:w-[340px] lg:w-[360px] shrink-0 flex flex-col justify-between gap-8"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F] block">
                      0{index + 1} · {card.id}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#77776F]/80 mt-1 block">
                      {card.date}
                    </span>
                  </div>

                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      isAdd
                        ? 'bg-[#034F46]/10 text-[#034F46]'
                        : isSpend
                        ? 'bg-[#D9483B]/10 text-[#D9483B]'
                        : 'bg-[#1A1A1A]/8 text-[#1A1A1A]'
                    }`}
                  >
                    {isAdd && <ArrowUpRight className="w-4 h-4" />}
                    {isSpend && <ArrowDownRight className="w-4 h-4" />}
                    {!isAdd && !isSpend && <CircleDot className="w-4 h-4" />}
                  </div>
                </div>

                <div>
                  <p
                    className={`font-mono-tech text-[11px] uppercase tracking-[0.14em] mb-1.5 ${
                      isAdd
                        ? 'text-[#034F46]'
                        : isSpend
                        ? 'text-[#D9483B]'
                        : 'text-[#77776F]'
                    }`}
                  >
                    {card.category}
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-[28px] leading-snug text-[#1A1A1A]">
                    {card.title}
                  </h3>
                </div>

                <div className="pt-5 border-t border-[#E2E1D7] flex items-baseline justify-between gap-3">
                  <span
                    className={`font-mono-tech text-2xl font-semibold tabular-nums ${
                      isAdd
                        ? 'text-[#034F46]'
                        : isSpend
                        ? 'text-[#D9483B]'
                        : 'text-[#1A1A1A]'
                    }`}
                  >
                    {card.amount} CR
                  </span>
                  <span className="font-mono-tech text-xs text-[#77776F] tabular-nums">
                    Bal: {card.balanceAfter}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
