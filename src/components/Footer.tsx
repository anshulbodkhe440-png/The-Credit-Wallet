import React from 'react';
import { STUDENT_ROLL_NUMBER } from '../utils/walletService';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const links = [
    { id: 'home', label: 'Home' },
    { id: 'book-sessions', label: 'Book Sessions' },
    { id: 'my-bookings', label: 'My Bookings' },
    { id: 'wallet', label: 'Wallet' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'insights', label: 'Insights' },
    { id: 'admin', label: 'Admin' },
  ];

  return (
    <footer className="bg-[#034F46] text-[#FFFFEB] border-t border-[#FFFFEB]/15 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1220px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-tech text-xs font-semibold tracking-[0.16em] text-[#FFFFEB]">
              CREDIT WALLET
            </span>
            <span aria-hidden="true" className="text-[#FFFFEB]/40">·</span>
            <span className="font-mono-tech text-xs text-[#F6DF78]">
              STUDENT ROLL NO: {STUDENT_ROLL_NUMBER}
            </span>
          </div>
          <p className="font-body text-xs text-[#FFFFEB]/70">
            Designed for smarter digital credit management &amp; session booking.
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-4 sm:gap-5">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="font-mono-tech text-[11px] tracking-[0.12em] uppercase text-[#FFFFEB]/75 hover:text-[#FFFFEB] transition-colors cursor-pointer whitespace-nowrap"
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
};
