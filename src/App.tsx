/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ToastMessage, WalletState } from './types/wallet';
import {
  executeAddCredits,
  executeSpendCredits,
  loadWalletState,
  resetWalletState,
  updateProfileDisplayName,
} from './utils/walletService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PinnedWalletDemo } from './components/PinnedWalletDemo';
import { TransactionStorytelling } from './components/TransactionStorytelling';
import { FeatureShowcase } from './components/FeatureShowcase';
import { WalletDashboard } from './components/WalletDashboard';
import { WalletInsights } from './components/WalletInsights';
import { TransactionHistory } from './components/TransactionHistory';
import { AboutAndSettings } from './components/AboutAndSettings';
import { ClosingSection } from './components/ClosingSection';
import { Footer } from './components/Footer';
import { AddCreditsModal } from './components/AddCreditsModal';
import { SpendCreditsModal } from './components/SpendCreditsModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [wallet, setWallet] = useState<WalletState>(() => loadWalletState());
  const [activeSection, setActiveSection] = useState<string>('home');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSpendModalOpen, setIsSpendModalOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const navMatch =
      sectionId === 'settings' || sectionId === 'how-it-works'
        ? 'wallet'
        : sectionId;
    setActiveSection(navMatch);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Keep ScrollTrigger geometry calibrated when transaction list height changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [wallet.transactions.length]);

  useEffect(() => {
    const trackedIds = ['home', 'wallet', 'insights', 'transactions'];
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

      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset Credit Wallet?"
        message="This will clear your current transaction history and restore your wallet to the initial 10-credit allocation. This action cannot be undone."
        confirmLabel="CONFIRM RESET"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetDialogOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
