/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type {
  SessionBooking,
  ToastMessage,
  WalletState,
  WorkshopSession,
} from './types/wallet';
import {
  executeAddCredits,
  executeAdminMarkBookingCompleted,
  executeAdminSaveSession,
  executeBookSession,
  executeCancelBooking,
  executeSpendCredits,
  loadWalletState,
  resetWalletState,
  updateProfileDisplayName,
  type AdminSessionInput,
} from './utils/walletService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PinnedWalletDemo } from './components/PinnedWalletDemo';
import { TransactionStorytelling } from './components/TransactionStorytelling';
import { FeatureShowcase } from './components/FeatureShowcase';
import { BookSessionsSection } from './components/BookSessionsSection';
import { MyBookingsSection } from './components/MyBookingsSection';
import { WalletDashboard } from './components/WalletDashboard';
import { WalletInsights } from './components/WalletInsights';
import { TransactionHistory } from './components/TransactionHistory';
import { AboutAndSettings } from './components/AboutAndSettings';
import { AdminPanelSection } from './components/AdminPanelSection';
import { ClosingSection } from './components/ClosingSection';
import { Footer } from './components/Footer';
import { AddCreditsModal } from './components/AddCreditsModal';
import { SpendCreditsModal } from './components/SpendCreditsModal';
import { SessionDetailsModal } from './components/SessionDetailsModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [wallet, setWallet] = useState<WalletState>(() => loadWalletState());
  const [activeSection, setActiveSection] = useState<string>('home');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSpendModalOpen, setIsSpendModalOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<WorkshopSession | null>(null);
  const [bookingPendingCancel, setBookingPendingCancel] =
    useState<SessionBooking | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const navMatch =
      sectionId === 'settings' || sectionId === 'how-it-works' || sectionId === 'admin'
        ? 'wallet'
        : sectionId;
    setActiveSection(navMatch);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Keep ScrollTrigger geometry calibrated when dynamic lists update
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [wallet.transactions.length, wallet.bookings.length, wallet.sessions.length]);

  useEffect(() => {
    const trackedIds = [
      'home',
      'book-sessions',
      'my-bookings',
      'wallet',
      'insights',
      'transactions',
    ];
    const handleScroll = () => {
      const scrollMarker = window.scrollY + 220;
      let current = 'home';
      for (const id of trackedIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAddCredits = useCallback(
    (amount: string, note?: string): { ok: boolean; error?: string } => {
      const result = executeAddCredits(wallet, amount, note);
      if (!result.ok || !result.state) {
        return { ok: false, error: result.error };
      }
      setWallet(result.state);
      pushToast('success', 'CREDITS ADDED SUCCESSFULLY.');
      return { ok: true };
    },
    [wallet, pushToast]
  );

  const handleSpendCredits = useCallback(
    (amount: string, description: string): { ok: boolean; error?: string } => {
      const result = executeSpendCredits(wallet, amount, description);
      if (!result.ok || !result.state) {
        return { ok: false, error: result.error };
      }
      setWallet(result.state);
      pushToast('success', 'TRANSACTION COMPLETED.');
      return { ok: true };
    },
    [wallet, pushToast]
  );

  const handleConfirmBooking = useCallback(
    (sessionId: string): { ok: boolean; error?: string } => {
      const result = executeBookSession(wallet, sessionId);
      if (!result.ok || !result.state) {
        pushToast('error', result.error || 'Booking could not be completed.');
        return { ok: false, error: result.error };
      }
      setWallet(result.state);
      pushToast(
        'success',
        `BOOKING CONFIRMED (${result.booking?.id}). ${result.booking?.creditsSpent} CREDITS DEDUCTED.`
      );
      return { ok: true };
    },
    [wallet, pushToast]
  );

  const handleQuickBook = useCallback(
    (session: WorkshopSession) => {
      // Open detail modal so user clearly reviews conditions & wallet balance before deduction,
      // or reject directly if insufficient/duplicate with clear feedback.
      setSelectedSession(session);
    },
    []
  );

  const handleConfirmCancelBooking = useCallback(() => {
    if (!bookingPendingCancel) return;
    const result = executeCancelBooking(wallet, bookingPendingCancel.id);
    if (!result.ok || !result.state) {
      pushToast('error', result.error || 'Could not cancel booking.');
      setBookingPendingCancel(null);
      return;
    }
    setWallet(result.state);
    pushToast(
      'success',
      `BOOKING CANCELLED. +${bookingPendingCancel.creditsSpent} CREDITS REFUNDED TO WALLET.`
    );
    setBookingPendingCancel(null);
  }, [wallet, bookingPendingCancel, pushToast]);

  const handleAdminSaveSession = useCallback(
    (input: AdminSessionInput): { ok: boolean; error?: string } => {
      const result = executeAdminSaveSession(wallet, input);
      if (!result.ok || !result.state) {
        return { ok: false, error: result.error };
      }
      setWallet(result.state);
      pushToast(
        'success',
        input.id ? 'SESSION UPDATED SUCCESSFULLY.' : 'NEW SESSION PUBLISHED.'
      );
      return { ok: true };
    },
    [wallet, pushToast]
  );

  const handleAdminMarkCompleted = useCallback(
    (bookingId: string): { ok: boolean; error?: string } => {
      const result = executeAdminMarkBookingCompleted(wallet, bookingId);
      if (!result.ok || !result.state) {
        pushToast('error', result.error || 'Unable to update booking.');
        return { ok: false, error: result.error };
      }
      setWallet(result.state);
      pushToast('success', 'BOOKING MARKED AS COMPLETED.');
      return { ok: true };
    },
    [wallet, pushToast]
  );

  const handleUpdateDisplayName = useCallback(
    (newName: string): { ok: boolean; error?: string } => {
      const result = updateProfileDisplayName(wallet, newName);
      if (!result.ok || !result.state) {
        return { ok: false, error: result.error };
      }
      setWallet(result.state);
      pushToast('success', 'DISPLAY NAME UPDATED.');
      return { ok: true };
    },
    [wallet, pushToast]
  );

  const handleConfirmReset = useCallback(() => {
    const fresh = resetWalletState(wallet.profile);
    setWallet(fresh);
    setIsResetDialogOpen(false);
    pushToast('info', 'WALLET RESET TO 10 CREDITS.');
  }, [wallet.profile, pushToast]);

  const activeBookingForSelected = selectedSession
    ? wallet.bookings.find(
        (b) =>
          b.sessionId === selectedSession.id &&
          b.userId === wallet.profile.walletId &&
          (b.status === 'UPCOMING' || b.status === 'COMPLETED')
      )
    : undefined;

  return (
    <div className="min-h-screen bg-[#FFFFEB] text-[#1A1A1A] flex flex-col">
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="flex-1">
        <HeroSection
          wallet={wallet}
          onExploreWallet={() => handleNavigate('wallet')}
          onSeeHowItWorks={() => handleNavigate('how-it-works')}
        />

        <PinnedWalletDemo />

        <TransactionStorytelling />

        <FeatureShowcase
          wallet={wallet}
          onOpenWallet={() => handleNavigate('wallet')}
        />

        <BookSessionsSection
          sessions={wallet.sessions}
          bookings={wallet.bookings}
          currentBalance={wallet.currentBalance}
          userId={wallet.profile.walletId}
          onViewDetails={(s) => setSelectedSession(s)}
          onQuickBook={handleQuickBook}
          onOpenMyBookings={() => handleNavigate('my-bookings')}
          onOpenAdmin={() => handleNavigate('admin')}
        />

        <MyBookingsSection
          bookings={wallet.bookings}
          onRequestCancelBooking={(b) => setBookingPendingCancel(b)}
          onBrowseSessions={() => handleNavigate('book-sessions')}
        />

        <WalletDashboard
          wallet={wallet}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenSpendModal={() => setIsSpendModalOpen(true)}
        />

        <WalletInsights wallet={wallet} />

        <TransactionHistory transactions={wallet.transactions} />

        <AboutAndSettings
          wallet={wallet}
          onUpdateName={handleUpdateDisplayName}
          onRequestReset={() => setIsResetDialogOpen(true)}
        />

        <AdminPanelSection
          wallet={wallet}
          onSaveSession={handleAdminSaveSession}
          onMarkBookingCompleted={handleAdminMarkCompleted}
          onCancelBooking={(b) => setBookingPendingCancel(b)}
        />

        <ClosingSection onOpenWallet={() => handleNavigate('wallet')} />
      </main>

      <Footer onNavigate={handleNavigate} />

      <AddCreditsModal
        isOpen={isAddModalOpen}
        currentBalance={wallet.currentBalance}
        onClose={() => setIsAddModalOpen(false)}
        onConfirm={handleAddCredits}
      />

      <SpendCreditsModal
        isOpen={isSpendModalOpen}
        currentBalance={wallet.currentBalance}
        onClose={() => setIsSpendModalOpen(false)}
        onConfirm={handleSpendCredits}
      />

      <SessionDetailsModal
        session={selectedSession}
        currentBalance={wallet.currentBalance}
        existingBooking={activeBookingForSelected}
        onClose={() => setSelectedSession(null)}
        onConfirmBooking={handleConfirmBooking}
        onOpenAddCredits={() => setIsAddModalOpen(true)}
      />

      <ConfirmDialog
        isOpen={Boolean(bookingPendingCancel)}
        title="Cancel Session Booking?"
        message={
          bookingPendingCancel
            ? `Cancelling "${bookingPendingCancel.sessionTitle}" (${bookingPendingCancel.id}) will release your seat and automatically refund ${bookingPendingCancel.creditsSpent} credits to your wallet ledger.`
            : ''
        }
        confirmLabel="CONFIRM CANCELLATION"
        onConfirm={handleConfirmCancelBooking}
        onCancel={() => setBookingPendingCancel(null)}
      />

      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset Credit Wallet?"
        message="This will clear your current transaction history and bookings, and restore your wallet to the initial 10-credit allocation. This action cannot be undone."
        confirmLabel="CONFIRM RESET"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetDialogOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
