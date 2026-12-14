import React, { useState } from 'react';
import { Wallet, Menu, X } from 'lucide-react';
import { STUDENT_ROLL_NUMBER } from '../utils/walletService';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'book-sessions', label: 'BOOK SESSIONS' },
  { id: 'my-bookings', label: 'MY BOOKINGS' },
  { id: 'wallet', label: 'WALLET' },
  { id: 'transactions', label: 'TRANSACTIONS' },
  { id: 'insights', label: 'INSIGHTS' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-3.5 left-0 right-0 z-40 px-4 sm:px-6 lg:px-8 pointer-events-none">
      <div className="max-w-[1320px] mx-auto pointer-events-auto">
        <div className="wf-nav-pill rounded-full px-4 sm:px-6 h-14 sm:h-[60px] flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark + 3D Glass Wallet Mark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#034F46] rounded-full py-1 pr-2"
            aria-label="Credit Wallet Home"
          >
            <img
              src="/assets/aistudio/Gemini_Generated_Image_mqg21tmqg21tmqg2_fb9b4b1c.png"
              alt="Credit Wallet Emblem"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover shrink-0 border border-[#1A1A1A]/10"
            />
            <span className="font-mono-tech text-xs sm:text-[13px] font-semibold tracking-[0.14em] text-[#1A1A1A]">
              CREDIT WALLET
            </span>
          </button>

          {/* Center: Minimal Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1.5 xl:gap-3"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <React.Fragment key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`relative font-mono-tech text-[11px] tracking-[0.11em] px-2 py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#034F46] rounded-md ${
                      isActive
                        ? 'text-[#034F46] font-semibold'
                        : 'text-[#77776F] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute left-2 right-2 bottom-0.5 h-[1.5px] bg-[#034F46] transition-opacity duration-200 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                  {idx < NAV_ITEMS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="text-[#77776F]/35 text-[10px] select-none"
                    >
                      |
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right: Roll No Badge + Wallet Icon + Open Wallet CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="hidden xl:inline-flex items-center font-mono-tech text-[11px] tracking-[0.08em] text-[#034F46] bg-[#EAEAE2]/75 border border-[#1A1A1A]/8 rounded-full px-3 py-1 whitespace-nowrap shrink-0">
              ROLL NO: {STUDENT_ROLL_NUMBER}
            </span>

            <button
              type="button"
              onClick={() => handleNav('wallet')}
              aria-label="Jump to Wallet"
              title="Wallet"
              className="w-9 h-9 rounded-full wf-btn-outline flex items-center justify-center text-[#1A1A1A] shrink-0 cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleNav('wallet')}
              className="hidden sm:inline-flex items-center justify-center wf-btn-yellow rounded-full px-4 py-2 font-body text-xs font-semibold text-[#1A1A1A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Wallet
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-9 h-9 rounded-full wf-btn-outline flex items-center justify-center text-[#1A1A1A] shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 wf-nav-pill rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#1A1A1A]/10">
              <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#034F46] font-medium">
                ROLL NO: {STUDENT_ROLL_NUMBER}
              </span>
              <button
                type="button"
                onClick={() => handleNav('wallet')}
                className="wf-btn-yellow rounded-full px-3.5 py-1.5 font-body text-xs font-semibold text-[#1A1A1A]"
              >
                Open Wallet
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`min-h-[44px] px-3.5 rounded-2xl font-mono-tech text-[11px] tracking-[0.1em] text-left transition-colors ${
                      isActive
                        ? 'bg-[#034F46] text-[#FFFFEB] font-semibold'
                        : 'bg-[#FFFFEB] text-[#1A1A1A] border border-[#E2E1D7]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
