import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  RotateCcw,
} from 'lucide-react';
import type { BookingStatus, SessionBooking } from '../types/wallet';

interface MyBookingsSectionProps {
  bookings: SessionBooking[];
  onRequestCancelBooking: (booking: SessionBooking) => void;
  onBrowseSessions: () => void;
}

type BookingTab = 'ALL' | BookingStatus;

const BOOKING_TABS: { id: BookingTab; label: string }[] = [
  { id: 'ALL', label: 'All Bookings' },
  { id: 'UPCOMING', label: 'Upcoming' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

export const MyBookingsSection: React.FC<MyBookingsSectionProps> = ({
  bookings,
  onRequestCancelBooking,
  onBrowseSessions,
}) => {
  const [activeTab, setActiveTab] = useState<BookingTab>('ALL');

  const counts = useMemo(() => {
    return {
      ALL: bookings.length,
      UPCOMING: bookings.filter((b) => b.status === 'UPCOMING').length,
      COMPLETED: bookings.filter((b) => b.status === 'COMPLETED').length,
      CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
    };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    if (activeTab === 'ALL') return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  return (
    <section
      id="my-bookings"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FFFFEB]"
    >
      <div className="max-w-[1220px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
              PERSONAL SCHEDULE &amp; RESERVATIONS
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-[#1A1A1A]">
              My <em className="italic font-normal text-[#034F46]">bookings</em>.
            </h2>
            <p className="font-body text-[#77776F] text-base sm:text-lg mt-2">
              Manage upcoming workshops, review completed sessions, or cancel eligible
              bookings for an automatic credit refund.
            </p>
          </div>

          <button
            type="button"
            onClick={onBrowseSessions}
            className="wf-btn-yellow rounded-full px-6 py-3 font-mono-tech text-xs font-semibold tracking-[0.12em] self-start md:self-auto cursor-pointer whitespace-nowrap"
          >
            EXPLORE SESSIONS
          </button>
        </div>

        <div className="wf-card rounded-[28px] p-5 sm:p-7">
          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2E1D7]">
            <div
              role="tablist"
              aria-label="Filter bookings by status"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAEAE2] rounded-full"
            >
              {BOOKING_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[36px] px-4 py-1.5 rounded-full font-mono-tech text-xs transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                        : 'text-[#77776F] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {tab.label} ({counts[tab.id]})
                  </button>
                );
              })}
            </div>

            <span className="font-mono-tech text-[11px] text-[#77776F]">
              Policy: 100% credit refund on upcoming cancellations
            </span>
          </div>

          {visibleBookings.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-[#EAEAE2] mx-auto flex items-center justify-center text-[#034F46] mb-4">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl font-medium text-[#1A1A1A]">
                {activeTab === 'ALL'
                  ? 'No session bookings yet'
                  : `No ${activeTab.toLowerCase()} bookings`}
              </h3>
              <p className="font-body text-sm text-[#77776F] max-w-md mx-auto mt-1.5">
                Discover interactive workshops in Technology, Finance, Design, and
                more using your available wallet credits.
              </p>
              <button
                type="button"
                onClick={onBrowseSessions}
                className="mt-5 wf-btn-yellow rounded-full px-6 py-2.5 font-mono-tech text-xs font-semibold cursor-pointer"
              >
                BROWSE SESSIONS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-6">
              {visibleBookings.map((booking) => {
                const isUpcoming = booking.status === 'UPCOMING';
                const isCompleted = booking.status === 'COMPLETED';
                const isCancelled = booking.status === 'CANCELLED';

                return (
                  <article
                    key={booking.id}
                    className="wf-card-cream rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[#77776F]">
                            <span className="text-[#1A1A1A] font-medium">
                              {booking.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{booking.category}</span>
                          </div>
                          <h3 className="font-editorial text-2xl leading-snug text-[#1A1A1A] mt-1">
                            {booking.sessionTitle}
                          </h3>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 font-mono-tech text-[11px] font-semibold px-3 py-1 rounded-full shrink-0 ${
                            isUpcoming
                              ? 'bg-[#F6DF78] text-[#1A1A1A]'
                              : isCompleted
                              ? 'bg-[#034F46]/12 text-[#034F46]'
                              : 'bg-[#D9483B]/12 text-[#D9483B]'
                          }`}
                        >
                          {isUpcoming && <CalendarCheck className="w-3.5 h-3.5" />}
                          {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {isCancelled && <XCircle className="w-3.5 h-3.5" />}
                          <span>{booking.status}</span>
                        </span>
                      </div>

                      <p className="font-body text-xs text-[#77776F]">
                        Instructor:{' '}
                        <span className="text-[#1A1A1A] font-medium">
                          {booking.instructorName}
                        </span>
                      </p>

                      <div className="grid grid-cols-2 gap-3 pt-2 font-mono-tech text-xs">
                        <div className="rounded-xl bg-[#F7F6EF] border border-[#E2E1D7] p-3">
                          <span className="text-[10px] text-[#77776F] flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#034F46]" />
                            SESSION SCHEDULE
                          </span>
                          <span className="text-[#1A1A1A] font-medium mt-1 block">
                            {booking.sessionDate}
                          </span>
                          <span className="text-[11px] text-[#77776F] block">
                            {booking.sessionTime} ({booking.duration})
                          </span>
                        </div>

                        <div className="rounded-xl bg-[#F7F6EF] border border-[#E2E1D7] p-3">
                          <span className="text-[10px] text-[#77776F] flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#034F46]" />
                            BOOKED ON
                          </span>
                          <span className="text-[#1A1A1A] font-medium mt-1 block text-[11px]">
                            {booking.bookedDate}
                          </span>
                          <span className="text-[11px] text-[#034F46] font-semibold mt-0.5 block tabular-nums">
                            {booking.creditsSpent} CREDITS SPENT
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E1D7] flex items-center justify-between gap-3">
                      <span className="font-mono-tech text-[11px] text-[#77776F] truncate">
                        Tx: {booking.bookingTransactionId}
                      </span>

                      {isUpcoming ? (
                        <button
                          type="button"
                          onClick={() => onRequestCancelBooking(booking)}
                          className="min-h-[38px] px-4 py-1.5 rounded-full wf-btn-outline border-[#D9483B]/40 text-[#D9483B] hover:bg-[#D9483B]/8 font-mono-tech text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Cancel &amp; Refund</span>
                        </button>
                      ) : isCancelled ? (
                        <span className="font-mono-tech text-[11px] text-[#034F46] font-semibold shrink-0">
                          Refunded +{booking.refundedCredits ?? booking.creditsSpent} CR
                        </span>
                      ) : (
                        <span className="font-mono-tech text-[11px] text-[#034F46] font-medium shrink-0">
                          Attended
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
