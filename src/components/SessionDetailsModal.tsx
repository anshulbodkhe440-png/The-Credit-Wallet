import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  Plus,
} from 'lucide-react';
import type { SessionBooking, WorkshopSession } from '../types/wallet';
import { formatCredits, roundCredits } from '../utils/walletService';

interface SessionDetailsModalProps {
  session: WorkshopSession | null;
  currentBalance: number;
  existingBooking?: SessionBooking;
  onClose: () => void;
  onConfirmBooking: (sessionId: string) => { ok: boolean; error?: string };
  onOpenAddCredits: () => void;
}

export const SessionDetailsModal: React.FC<SessionDetailsModalProps> = ({
  session,
  currentBalance,
  existingBooking,
  onClose,
  onConfirmBooking,
  onOpenAddCredits,
}) => {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setError('');
    setIsSubmitting(false);
  }, [session?.id]);

  useEffect(() => {
    if (!session) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [session, onClose]);

  if (!session) return null;

  const isAlreadyBooked =
    existingBooking &&
    (existingBooking.status === 'UPCOMING' || existingBooking.status === 'COMPLETED');
  const isSoldOut = session.availableSeats <= 0;
  const insufficientCredits = currentBalance < session.creditCost;
  const remainingBalance = roundCredits(currentBalance - session.creditCost);

  const handleBook = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const res = onConfirmBooking(session.id);
    if (!res.ok) {
      setError(res.error || 'Could not confirm booking.');
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/55 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="wf-card-cream w-full max-w-2xl rounded-[28px] overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col">
        {/* Top Image Banner */}
        <div className="relative h-48 sm:h-56 w-full bg-[#EAEAE2] shrink-0">
          <img
            src={session.imageUrl}
            alt={session.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session details"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FFFFEB]/95 border border-[#E2E1D7] flex items-center justify-center text-[#1A1A1A] hover:bg-[#FFFFEB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-5 bg-[#034F46] text-[#FFFFEB] rounded-full px-3.5 py-1 font-mono-tech text-xs font-semibold">
            {session.category} · {session.creditCost}{' '}
            {session.creditCost === 1 ? 'CREDIT' : 'CREDITS'}
          </div>
        </div>

        {/* Scrollable Details Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
          <div>
            <h3
              id="session-detail-title"
              className="font-editorial text-3xl sm:text-4xl leading-tight text-[#1A1A1A]"
            >
              {session.title}
            </h3>
            <p className="font-body text-sm sm:text-base text-[#77776F] leading-relaxed mt-3">
              {session.fullDescription}
            </p>
          </div>

          {/* Schedule & Capacity Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-tech">
            <div className="wf-card rounded-2xl p-3.5">
              <span className="flex items-center gap-1.5 text-[10px] text-[#77776F]">
                <Calendar className="w-3.5 h-3.5 text-[#034F46]" />
                DATE &amp; TIME
              </span>
              <span className="text-xs font-semibold text-[#1A1A1A] mt-1 block">
                {session.date}
              </span>
              <span className="text-[11px] text-[#77776F] block">{session.time}</span>
            </div>

            <div className="wf-card rounded-2xl p-3.5">
              <span className="flex items-center gap-1.5 text-[10px] text-[#77776F]">
                <Clock className="w-3.5 h-3.5 text-[#034F46]" />
                DURATION
              </span>
              <span className="text-xs font-semibold text-[#1A1A1A] mt-1 block">
                {session.duration}
              </span>
            </div>

            <div className="wf-card rounded-2xl p-3.5">
              <span className="flex items-center gap-1.5 text-[10px] text-[#77776F]">
                <Users className="w-3.5 h-3.5 text-[#034F46]" />
                AVAILABLE SEATS
              </span>
              <span className="text-xs font-semibold text-[#1A1A1A] mt-1 block tabular-nums">
                {session.availableSeats} of {session.totalSeats}
              </span>
            </div>

            <div className="wf-card rounded-2xl p-3.5">
              <span className="text-[10px] text-[#77776F] block">CREDIT COST</span>
              <span className="text-sm font-semibold text-[#034F46] mt-1 block tabular-nums">
                {session.creditCost} CREDITS
              </span>
            </div>
          </div>

          {/* Instructor Card */}
          <div className="wf-card rounded-2xl p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#034F46] font-semibold">
              <UserCheck className="w-4 h-4" />
              <span>INSTRUCTOR</span>
            </div>
            <p className="font-body text-base font-semibold text-[#1A1A1A]">
              {session.instructorName}{' '}
              <span className="font-normal text-sm text-[#77776F]">
                — {session.instructorRole}
              </span>
            </p>
            <p className="font-body text-xs sm:text-sm text-[#77776F] leading-relaxed">
              {session.instructorBio}
            </p>
          </div>

          {/* Booking Conditions & Cancellation Policy */}
          <div className="space-y-2.5">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F]">
              BOOKING CONDITIONS &amp; POLICY
            </p>
            <ul className="space-y-1.5 font-body text-xs sm:text-sm text-[#1A1A1A]/85">
              {session.bookingConditions.map((cond) => (
                <li key={cond} className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#034F46] shrink-0 mt-0.5" />
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
            <p className="font-mono-tech text-[11px] text-[#034F46] pt-1">
              Cancellation Policy: {session.cancellationPolicy}
            </p>
          </div>

          {/* Wallet Impact Summary */}
          <div className="rounded-2xl bg-[#F7F6EF] border border-[#E2E1D7] p-4 space-y-2 font-mono-tech text-xs">
            <div className="flex items-center justify-between text-[#77776F]">
              <span>Current Wallet Balance</span>
              <span className="tabular-nums font-medium text-[#1A1A1A]">
                {formatCredits(currentBalance)} CREDITS
              </span>
            </div>
            <div className="flex items-center justify-between text-[#D9483B]">
              <span>Session Fee</span>
              <span className="tabular-nums font-semibold">
                -{session.creditCost} CREDITS
              </span>
            </div>
            <div className="pt-2 border-t border-[#E2E1D7] flex items-center justify-between text-sm font-semibold">
              <span className="text-[#1A1A1A]">Balance After Booking</span>
              <span
                className={`tabular-nums ${
                  insufficientCredits ? 'text-[#D9483B]' : 'text-[#034F46]'
                }`}
              >
                {insufficientCredits
                  ? 'INSUFFICIENT CREDITS'
                  : `${formatCredits(remainingBalance)} CREDITS`}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl bg-[#D9483B]/10 border border-[#D9483B]/30 px-4 py-3 text-xs text-[#B91C1C]"
            >
              <AlertCircle className="w-4 h-4 text-[#D9483B] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="sm:flex-1 min-h-[46px] rounded-full wf-btn-outline font-mono-tech text-xs font-semibold tracking-[0.12em] cursor-pointer"
            >
              CLOSE
            </button>

            {isAlreadyBooked ? (
              <div className="sm:flex-[1.6] min-h-[46px] rounded-full bg-[#034F46]/12 text-[#034F46] border border-[#034F46]/25 font-mono-tech text-xs font-semibold inline-flex items-center justify-center gap-2 px-4">
                <CheckCircle2 className="w-4 h-4" />
                <span>ALREADY BOOKED ({existingBooking?.id})</span>
              </div>
            ) : insufficientCredits ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddCredits();
                }}
                className="sm:flex-[1.6] min-h-[46px] rounded-full wf-btn-yellow font-mono-tech text-xs font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>ADD CREDITS TO BOOK</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isSoldOut || isSubmitting}
                onClick={handleBook}
                className="sm:flex-[1.6] min-h-[46px] rounded-full wf-btn-yellow font-mono-tech text-xs font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSoldOut ? 'SESSION SOLD OUT' : 'CONFIRM BOOKING'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
