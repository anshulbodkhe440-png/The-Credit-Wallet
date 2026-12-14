import React, { useState } from 'react';
import {
  Shield,
  Plus,
  Edit3,
  CheckCircle2,
  RotateCcw,
  Users,
  Lock,
  Unlock,
  AlertCircle,
} from 'lucide-react';
import type {
  SessionBooking,
  SessionCategory,
  WalletState,
  WorkshopSession,
} from '../types/wallet';
import { SESSION_CATEGORIES } from '../data/defaultSessions';
import {
  formatCredits,
  type AdminSessionInput,
} from '../utils/walletService';

interface AdminPanelSectionProps {
  wallet: WalletState;
  onSaveSession: (input: AdminSessionInput) => { ok: boolean; error?: string };
  onMarkBookingCompleted: (bookingId: string) => { ok: boolean; error?: string };
  onCancelBooking: (booking: SessionBooking) => void;
}

type AdminTab = 'SESSIONS' | 'BOOKINGS' | 'USERS';

const EMPTY_FORM: AdminSessionInput = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  instructorName: '',
  instructorRole: '',
  instructorBio: '',
  category: 'Technology',
  date: 'Dec 26, 2026',
  time: '04:00 PM IST',
  duration: '60 mins',
  totalSeats: 15,
  availableSeats: 15,
  creditCost: 3,
};

export const AdminPanelSection: React.FC<AdminPanelSectionProps> = ({
  wallet,
  onSaveSession,
  onMarkBookingCompleted,
  onCancelBooking,
}) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('SESSIONS');
  const [form, setForm] = useState<AdminSessionInput>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');

  const handleEditClick = (session: WorkshopSession) => {
    setEditingId(session.id);
    setForm({
      id: session.id,
      title: session.title,
      shortDescription: session.shortDescription,
      fullDescription: session.fullDescription,
      instructorName: session.instructorName,
      instructorRole: session.instructorRole,
      instructorBio: session.instructorBio,
      category: session.category,
      date: session.date,
      time: session.time,
      duration: session.duration,
      totalSeats: session.totalSeats,
      availableSeats: session.availableSeats,
      creditCost: session.creditCost,
    });
    setFormError('');
  };

  const handleResetForm = () => {
    setEditingId(undefined);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleSubmitSession = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSaveSession({ ...form, id: editingId });
    if (!res.ok) {
      setFormError(res.error || 'Could not save session.');
      return;
    }
    handleResetForm();
  };

  return (
    <section
      id="admin"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#FFFFEB] border-t border-[#E2E1D7]"
    >
      <div className="max-w-[1220px] mx-auto">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#034F46] font-semibold mb-2">
              ADMINISTRATION CONSOLE
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-[#1A1A1A]">
              Session &amp; ledger <em className="italic font-normal text-[#034F46]">administration</em>.
            </h2>
            <p className="font-body text-[#77776F] text-base mt-2">
              Add or edit workshops, set credit pricing (1–5), manage seats, and oversee
              user bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAuthorized((prev) => !prev)}
            className={`min-h-[44px] px-5 py-2.5 rounded-full font-mono-tech text-xs font-semibold tracking-[0.1em] inline-flex items-center gap-2 cursor-pointer self-start md:self-auto whitespace-nowrap ${
              isAuthorized
                ? 'bg-[#034F46] text-[#FFFFEB]'
                : 'wf-btn-yellow text-[#1A1A1A]'
            }`}
          >
            {isAuthorized ? (
              <>
                <Unlock className="w-4 h-4" />
                <span>ADMIN ACCESS ACTIVE (LOCK)</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>ENABLE AUTHORIZED ADMIN MODE</span>
              </>
            )}
          </button>
        </div>

        {!isAuthorized ? (
          <div className="wf-card rounded-[28px] p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#034F46]/10 flex items-center justify-center text-[#034F46] shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-editorial text-2xl text-[#1A1A1A]">
                  Authorized Administrator Workspace
                </h3>
                <p className="font-body text-sm text-[#77776F] mt-1 max-w-xl">
                  Reuses your active Credit Wallet session ({wallet.profile.walletId}).
                  Enable Authorized Admin Mode to add sessions, update seat capacities or
                  credit costs, and manage participant bookings.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAuthorized(true)}
              className="wf-btn-yellow rounded-full px-6 py-3 font-mono-tech text-xs font-semibold tracking-[0.12em] whitespace-nowrap shrink-0 cursor-pointer"
            >
              UNLOCK ADMIN CONSOLE
            </button>
          </div>
        ) : (
          <div className="wf-card rounded-[28px] p-5 sm:p-8 space-y-8">
            {/* Admin Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E1D7]">
              <div
                role="tablist"
                aria-label="Admin sections"
                className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAEAE2] rounded-full"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'SESSIONS'}
                  onClick={() => setActiveTab('SESSIONS')}
                  className={`min-h-[36px] px-4 py-1.5 rounded-full font-mono-tech text-xs cursor-pointer ${
                    activeTab === 'SESSIONS'
                      ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                      : 'text-[#77776F] hover:text-[#1A1A1A]'
                  }`}
                >
                  Manage Sessions ({wallet.sessions.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'BOOKINGS'}
                  onClick={() => setActiveTab('BOOKINGS')}
                  className={`min-h-[36px] px-4 py-1.5 rounded-full font-mono-tech text-xs cursor-pointer ${
                    activeTab === 'BOOKINGS'
                      ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                      : 'text-[#77776F] hover:text-[#1A1A1A]'
                  }`}
                >
                  Manage Bookings ({wallet.bookings.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'USERS'}
                  onClick={() => setActiveTab('USERS')}
                  className={`min-h-[36px] px-4 py-1.5 rounded-full font-mono-tech text-xs cursor-pointer ${
                    activeTab === 'USERS'
                      ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                      : 'text-[#77776F] hover:text-[#1A1A1A]'
                  }`}
                >
                  Users &amp; Booking History
                </button>
              </div>

              <span className="font-mono-tech text-xs text-[#034F46] font-semibold">
                AUTHORIZED: {wallet.profile.displayName.toUpperCase()}
              </span>
            </div>

            {/* TAB 1: ADD / EDIT SESSIONS */}
            {activeTab === 'SESSIONS' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Session Form */}
                <form
                  onSubmit={handleSubmitSession}
                  className="lg:col-span-5 wf-card-cream rounded-[24px] p-5 sm:p-6 space-y-4 h-fit"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-2xl text-[#1A1A1A]">
                      {editingId ? 'Edit Session' : 'Add New Session'}
                    </h3>
                    {editingId && (
                      <button
                        type="button"
                        onClick={handleResetForm}
                        className="font-mono-tech text-[11px] text-[#034F46] underline cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                      SESSION TITLE
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. Modern Distributed Ledger Lab"
                      className="w-full wf-input rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        CATEGORY
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value as SessionCategory })
                        }
                        className="w-full wf-input rounded-xl px-3 py-2.5 text-xs font-mono-tech"
                      >
                        {SESSION_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        CREDIT COST (1–5)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={form.creditCost}
                        onChange={(e) =>
                          setForm({ ...form, creditCost: Number(e.target.value) })
                        }
                        className="w-full wf-input rounded-xl px-3.5 py-2.5 text-sm font-mono-tech"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        INSTRUCTOR NAME
                      </label>
                      <input
                        type="text"
                        value={form.instructorName}
                        onChange={(e) =>
                          setForm({ ...form, instructorName: e.target.value })
                        }
                        placeholder="Host name"
                        className="w-full wf-input rounded-xl px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        INSTRUCTOR ROLE
                      </label>
                      <input
                        type="text"
                        value={form.instructorRole}
                        onChange={(e) =>
                          setForm({ ...form, instructorRole: e.target.value })
                        }
                        placeholder="e.g. Principal Lead"
                        className="w-full wf-input rounded-xl px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        DATE
                      </label>
                      <input
                        type="text"
                        value={form.date}
                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                        className="w-full wf-input rounded-xl px-3 py-2 text-xs font-mono-tech"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        TIME
                      </label>
                      <input
                        type="text"
                        value={form.time}
                        onChange={(e) => setForm({ ...form, time: e.target.value })}
                        className="w-full wf-input rounded-xl px-3 py-2 text-xs font-mono-tech"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        DURATION
                      </label>
                      <input
                        type="text"
                        value={form.duration}
                        onChange={(e) => setForm({ ...form, duration: e.target.value })}
                        className="w-full wf-input rounded-xl px-3 py-2 text-xs font-mono-tech"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        TOTAL SEATS
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={form.totalSeats}
                        onChange={(e) =>
                          setForm({ ...form, totalSeats: Number(e.target.value) })
                        }
                        className="w-full wf-input rounded-xl px-3.5 py-2 text-sm font-mono-tech"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                        AVAILABLE SEATS
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.availableSeats}
                        onChange={(e) =>
                          setForm({ ...form, availableSeats: Number(e.target.value) })
                        }
                        className="w-full wf-input rounded-xl px-3.5 py-2 text-sm font-mono-tech"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                      SHORT DESCRIPTION
                    </label>
                    <textarea
                      rows={2}
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm({ ...form, shortDescription: e.target.value })
                      }
                      placeholder="Brief workshop overview..."
                      className="w-full wf-input rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-tech text-[10px] tracking-[0.12em] text-[#77776F] mb-1">
                      FULL DESCRIPTION
                    </label>
                    <textarea
                      rows={3}
                      value={form.fullDescription}
                      onChange={(e) =>
                        setForm({ ...form, fullDescription: e.target.value })
                      }
                      placeholder="Complete syllabus & outcomes..."
                      className="w-full wf-input rounded-xl px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl bg-[#D9483B]/10 border border-[#D9483B]/30 px-3 py-2 text-xs text-[#B91C1C]"
                    >
                      <AlertCircle className="w-4 h-4 text-[#D9483B] shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full wf-btn-yellow rounded-full min-h-[44px] font-mono-tech text-xs font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingId ? 'UPDATE SESSION' : 'CREATE SESSION'}</span>
                  </button>
                </form>

                {/* Existing Sessions List */}
                <div className="lg:col-span-7 space-y-3">
                  <h3 className="font-editorial text-2xl text-[#1A1A1A] mb-2">
                    Published Sessions
                  </h3>
                  {wallet.sessions.map((s) => (
                    <div
                      key={s.id}
                      className="wf-card-cream rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[#77776F]">
                          <span className="text-[#034F46] font-semibold">{s.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.creditCost} CR</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {s.availableSeats}/{s.totalSeats} seats
                          </span>
                        </div>
                        <p className="font-body text-base font-semibold text-[#1A1A1A] truncate">
                          {s.title}
                        </p>
                        <p className="font-mono-tech text-xs text-[#77776F]">
                          {s.instructorName} · {s.date} · {s.time}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEditClick(s)}
                        className="wf-btn-outline rounded-full px-4 py-2 font-mono-tech text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: MANAGE BOOKINGS */}
            {activeTab === 'BOOKINGS' && (
              <div className="space-y-4">
                {wallet.bookings.length === 0 ? (
                  <p className="font-body text-sm text-[#77776F] py-6">
                    No bookings have been placed yet. Book a session in the Book
                    Sessions section to manage it here.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E1D7] font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#77776F]">
                          <th className="py-3 pr-4">Booking ID</th>
                          <th className="py-3 px-4">User</th>
                          <th className="py-3 px-4">Session</th>
                          <th className="py-3 px-4">Schedule</th>
                          <th className="py-3 px-4 text-right">Credits</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 pl-4 text-right">Admin Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E1D7] text-sm">
                        {wallet.bookings.map((b) => (
                          <tr key={b.id}>
                            <td className="py-3.5 pr-4 font-mono-tech text-xs font-medium text-[#1A1A1A] whitespace-nowrap">
                              {b.id}
                            </td>
                            <td className="py-3.5 px-4 font-body text-xs text-[#1A1A1A] whitespace-nowrap">
                              {b.userName} ({b.userId})
                            </td>
                            <td className="py-3.5 px-4 font-body text-sm font-medium text-[#1A1A1A]">
                              {b.sessionTitle}
                            </td>
                            <td className="py-3.5 px-4 font-mono-tech text-xs text-[#77776F] whitespace-nowrap">
                              {b.sessionDate} · {b.sessionTime}
                            </td>
                            <td className="py-3.5 px-4 font-mono-tech text-xs font-semibold text-right tabular-nums whitespace-nowrap">
                              {b.creditsSpent} CR
                            </td>
                            <td className="py-3.5 px-4 font-mono-tech text-xs font-semibold whitespace-nowrap">
                              <span
                                className={
                                  b.status === 'UPCOMING'
                                    ? 'text-[#034F46]'
                                    : b.status === 'CANCELLED'
                                    ? 'text-[#D9483B]'
                                    : 'text-[#1A1A1A]'
                                }
                              >
                                {b.status}
                              </span>
                            </td>
                            <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                              {b.status === 'UPCOMING' ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onMarkBookingCompleted(b.id)}
                                    className="px-3 py-1.5 rounded-full bg-[#034F46] text-[#FFFFEB] font-mono-tech text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>Complete</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onCancelBooking(b)}
                                    className="px-3 py-1.5 rounded-full wf-btn-outline border-[#D9483B]/40 text-[#D9483B] font-mono-tech text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Refund</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="font-mono-tech text-[11px] text-[#77776F]">
                                  No actions
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: USERS & BOOKING HISTORY */}
            {activeTab === 'USERS' && (
              <div className="space-y-5">
                <div className="wf-card-cream rounded-[24px] p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E1D7]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#034F46] text-[#FFFFEB] flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-body text-base font-semibold text-[#1A1A1A]">
                          {wallet.profile.displayName}
                        </h3>
                        <p className="font-mono-tech text-xs text-[#77776F]">
                          {wallet.profile.walletId} · Roll No: {wallet.profile.rollNumber} ·
                          Joined {wallet.profile.createdAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 font-mono-tech text-xs">
                      <div>
                        <span className="text-[#77776F] block text-[10px]">BALANCE</span>
                        <span className="font-semibold text-[#034F46] tabular-nums">
                          {formatCredits(wallet.currentBalance)} CR
                        </span>
                      </div>
                      <div>
                        <span className="text-[#77776F] block text-[10px]">BOOKINGS</span>
                        <span className="font-semibold text-[#1A1A1A] tabular-nums">
                          {wallet.bookings.length}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#77776F] block text-[10px]">TOTAL SPENT</span>
                        <span className="font-semibold text-[#D9483B] tabular-nums">
                          -{formatCredits(wallet.totalSpent)} CR
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <p className="font-mono-tech text-[11px] tracking-[0.12em] text-[#77776F] mb-3">
                      USER BOOKING HISTORY
                    </p>
                    {wallet.bookings.length === 0 ? (
                      <p className="font-body text-sm text-[#77776F]">
                        No session bookings recorded for this wallet user yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {wallet.bookings.map((b) => (
                          <div
                            key={b.id}
                            className="rounded-xl bg-[#F7F6EF] border border-[#E2E1D7] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs"
                          >
                            <span className="text-[#1A1A1A] font-medium">
                              {b.id} · {b.sessionTitle}
                            </span>
                            <span className="text-[#77776F]">
                              {b.bookedDate} · {b.creditsSpent} CR ·{' '}
                              <strong className="text-[#034F46]">{b.status}</strong>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
