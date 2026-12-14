import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Search,
  Users,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import type { SessionBooking, SessionCategory, WorkshopSession } from '../types/wallet';
import { SESSION_CATEGORIES } from '../data/defaultSessions';
import { formatCredits } from '../utils/walletService';

interface BookSessionsSectionProps {
  sessions: WorkshopSession[];
  bookings: SessionBooking[];
  currentBalance: number;
  userId: string;
  onViewDetails: (session: WorkshopSession) => void;
  onQuickBook: (session: WorkshopSession) => void;
  onOpenMyBookings: () => void;
  onOpenAdmin: () => void;
}

export const BookSessionsSection: React.FC<BookSessionsSectionProps> = ({
  sessions,
  bookings,
  currentBalance,
  userId,
  onViewDetails,
  onQuickBook,
  onOpenMyBookings,
  onOpenAdmin,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | SessionCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeBookedSessionIds = useMemo(() => {
    return new Set(
      bookings
        .filter(
          (b) =>
            b.userId === userId &&
            (b.status === 'UPCOMING' || b.status === 'COMPLETED')
        )
        .map((b) => b.sessionId)
    );
  }, [bookings, userId]);

  const upcomingCount = useMemo(
    () => bookings.filter((b) => b.userId === userId && b.status === 'UPCOMING').length,
    [bookings, userId]
  );

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (selectedCategory !== 'ALL' && s.category !== selectedCategory) return false;
      if (q) {
        const matchTitle = s.title.toLowerCase().includes(q);
        const matchInstructor = s.instructorName.toLowerCase().includes(q);
        const matchCategory = s.category.toLowerCase().includes(q);
        if (!matchTitle && !matchInstructor && !matchCategory) return false;
      }
      return true;
    });
  }, [sessions, selectedCategory, searchQuery]);

  return (
    <section
      id="book-sessions"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F6EF] border-y border-[#E2E1D7]"
    >
      <div className="max-w-[1220px] mx-auto">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
              SESSION DISCOVERY · 1 TO 5 CREDITS
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.03] tracking-tight text-[#1A1A1A] text-balance">
              Book live <em className="italic font-normal text-[#034F46]">sessions</em> &amp; workshops.
            </h2>
            <p className="font-body text-[#77776F] text-base sm:text-lg mt-2.5 max-w-2xl">
              Explore curated workshops and interactive sessions. Credits are deducted
              atomically and tracked directly in your ledger.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="wf-card-cream rounded-full px-4 py-2 font-mono-tech text-xs text-[#1A1A1A]">
              Available:{' '}
              <span className="font-semibold text-[#034F46] tabular-nums">
                {formatCredits(currentBalance)} CR
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenMyBookings}
              className="wf-btn-outline rounded-full px-4 py-2 font-mono-tech text-xs font-medium text-[#1A1A1A] cursor-pointer whitespace-nowrap"
            >
              My Bookings ({upcomingCount})
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="wf-btn-outline rounded-full px-4 py-2 font-mono-tech text-xs font-medium text-[#034F46] cursor-pointer whitespace-nowrap"
            >
              Admin Studio
            </button>
          </div>
        </div>

        {/* Category Filter Tabs + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-9">
          <div
            role="tablist"
            aria-label="Filter sessions by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EAEAE2] rounded-2xl sm:rounded-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'ALL'}
              onClick={() => setSelectedCategory('ALL')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                  : 'text-[#77776F] hover:text-[#1A1A1A]'
              }`}
            >
              All ({sessions.length})
            </button>
            {SESSION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                      : 'text-[#77776F] hover:text-[#1A1A1A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#77776F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sessions or hosts..."
              aria-label="Search sessions or instructors"
              className="w-full min-h-[42px] wf-input rounded-full pl-10 pr-4 py-2 text-sm text-[#1A1A1A] placeholder:text-[#77776F]"
            />
          </div>
        </div>

        {/* Session Grid */}
        {filteredSessions.length === 0 ? (
          <div className="wf-card-cream rounded-[28px] py-14 px-6 text-center">
            <p className="font-editorial text-2xl text-[#1A1A1A]">
              No workshops match this filter
            </p>
            <p className="font-body text-sm text-[#77776F] mt-1.5">
              Reset your category or search filter to browse all available sessions.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="mt-5 wf-btn-yellow rounded-full px-6 py-2.5 font-mono-tech text-xs font-semibold cursor-pointer"
            >
              SHOW ALL SESSIONS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => {
              const isBooked = activeBookedSessionIds.has(session.id);
              const isSoldOut = session.availableSeats <= 0;
              const cannotAfford = currentBalance < session.creditCost;
              const imgFailed = failedImages[session.id];

              return (
                <article
                  key={session.id}
                  className="wf-card-cream rounded-[28px] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#034F46]/40"
                >
                  {/* Photograph */}
                  <div>
                    <div
                      onClick={() => onViewDetails(session)}
                      className="relative aspect-[4/3] w-full bg-[#EAEAE2] overflow-hidden cursor-pointer group"
                    >
                      {!imgFailed ? (
                        <img
                          src={session.imageUrl}
                          alt={`${session.title} — ${session.category} workshop`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [session.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#034F46]/10 text-[#034F46]">
                          <Sparkles className="w-7 h-7 mb-2" />
                          <span className="font-mono-tech text-xs">{session.category}</span>
                        </div>
                      )}

                      {/* Credit Cost Tag (Bottom Left overlay for contrast) */}
                      <div className="absolute bottom-3 left-3 bg-[#FFFFEB]/95 backdrop-blur-sm border border-[#E2E1D7] rounded-full px-3 py-1 font-mono-tech text-xs font-semibold text-[#034F46] tabular-nums">
                        {session.creditCost} {session.creditCost === 1 ? 'CREDIT' : 'CREDITS'}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-6 pb-4 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[#77776F]">
                        <span className="text-[#034F46] font-semibold uppercase tracking-[0.08em]">
                          {session.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {session.availableSeats}/{session.totalSeats} seats left
                        </span>
                      </div>

                      <h3
                        onClick={() => onViewDetails(session)}
                        className="font-editorial text-2xl leading-[1.15] text-[#1A1A1A] cursor-pointer hover:text-[#034F46] transition-colors"
                      >
                        {session.title}
                      </h3>

                      <p className="font-body text-sm text-[#77776F] leading-relaxed line-clamp-2">
                        {session.shortDescription}
                      </p>

                      {/* Metadata rows */}
                      <div className="pt-2 space-y-1.5 font-mono-tech text-xs text-[#77776F]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#1A1A1A] font-medium truncate">
                            Host: {session.instructorName}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#034F46]" />
                            {session.date} · {session.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#034F46]" />
                            {session.duration}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#034F46]" />
                            {session.availableSeats} open
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Buttons */}
                  <div className="px-6 pb-6 pt-3 border-t border-[#E2E1D7] flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onViewDetails(session)}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-full wf-btn-outline font-mono-tech text-[11px] font-semibold tracking-[0.08em] cursor-pointer whitespace-nowrap"
                    >
                      View Details
                    </button>

                    {isBooked ? (
                      <button
                        type="button"
                        onClick={onOpenMyBookings}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-full bg-[#034F46]/12 text-[#034F46] border border-[#034F46]/25 font-mono-tech text-[11px] font-semibold tracking-[0.08em] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Booked</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onQuickBook(session)}
                        title={
                          cannotAfford
                            ? `Requires ${session.creditCost} credits (you have ${formatCredits(currentBalance)})`
                            : `Book ${session.title} for ${session.creditCost} credits`
                        }
                        className={`flex-1 min-h-[42px] px-3 py-2 rounded-full font-mono-tech text-[11px] font-semibold tracking-[0.08em] inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          isSoldOut
                            ? 'bg-[#EAEAE2] text-[#77776F] cursor-not-allowed'
                            : 'wf-btn-yellow cursor-pointer'
                        }`}
                      >
                        <span>{isSoldOut ? 'Sold Out' : 'Book Now'}</span>
                        {!isSoldOut && <ArrowUpRight className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
