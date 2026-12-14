import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, User } from 'lucide-react';
import type { WalletState } from '../types/wallet';
import { STUDENT_ROLL_NUMBER, formatCredits } from '../utils/walletService';

interface AboutAndSettingsProps {
  wallet: WalletState;
  onUpdateName: (name: string) => { ok: boolean; error?: string };
  onRequestReset: () => void;
}

export const AboutAndSettings: React.FC<AboutAndSettingsProps> = ({
  wallet,
  onUpdateName,
  onRequestReset,
}) => {
  const [nameInput, setNameInput] = useState(wallet.profile.displayName);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    setNameInput(wallet.profile.displayName);
  }, [wallet.profile.displayName]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onUpdateName(nameInput);
    if (!res.ok) {
      setNameError(res.error || 'Invalid display name.');
      return;
    }
    setNameError('');
  };

  return (
    <section
      id="settings"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7F6EF] border-t border-[#E2E1D7]"
    >
      <div className="max-w-[1220px] mx-auto">
        <div className="wf-card-cream rounded-[32px] p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E2E1D7]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#034F46] text-[#FFFFEB] flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#034F46] font-semibold">
                  WALLET PROFILE & CONTROLS
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1A1A]">
                  Identity & settings.
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onRequestReset}
              className="wf-btn-outline border-[#D9483B]/40 text-[#D9483B] hover:bg-[#D9483B]/8 hover:border-[#D9483B] font-mono-tech text-xs font-semibold tracking-[0.12em] px-5 py-3 rounded-full inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <RotateCcw className="w-4 h-4" />
              <span>RESET WALLET</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="wf-card rounded-2xl p-4 sm:p-5">
                <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#77776F] block">
                  ACCOUNT HOLDER
                </span>
                <span className="font-body text-base font-semibold text-[#1A1A1A] mt-1 block truncate">
                  {wallet.profile.displayName}
                </span>
              </div>

              <div className="wf-card rounded-2xl p-4 sm:p-5">
                <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#77776F] block">
                  WALLET ID
                </span>
                <span className="font-mono-tech text-base font-semibold text-[#1A1A1A] mt-1 block">
                  {wallet.profile.walletId}
                </span>
              </div>

              <div className="wf-card rounded-2xl p-4 sm:p-5">
                <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#77776F] block">
                  ACCOUNT CREATION DATE
                </span>
                <span className="font-mono-tech text-base font-semibold text-[#1A1A1A] mt-1 block">
                  {wallet.profile.createdAt}
                </span>
              </div>

              <div className="wf-card rounded-2xl p-4 sm:p-5">
                <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#77776F] block">
                  CURRENT WALLET BALANCE
                </span>
                <span className="font-mono-tech text-base font-semibold text-[#034F46] mt-1 block tabular-nums">
                  {formatCredits(wallet.currentBalance)} CREDITS
                </span>
              </div>

              <div className="sm:col-span-2 wf-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#77776F] block">
                    STUDENT ROLL NUMBER
                  </span>
                  <span className="font-mono-tech text-base font-semibold text-[#1A1A1A] mt-1 block">
                    {STUDENT_ROLL_NUMBER}
                  </span>
                </div>
                <span className="font-mono-tech text-xs text-[#034F46] font-semibold">
                  ACTIVE SESSION
                </span>
              </div>
            </div>

            <form
              onSubmit={handleSaveName}
              className="lg:col-span-5 wf-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <label
                  htmlFor="demo-display-name"
                  className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F] mb-2"
                >
                  UPDATE DEMO DISPLAY NAME
                </label>
                <input
                  id="demo-display-name"
                  type="text"
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  placeholder="Enter display name"
                  className="w-full wf-input rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#77776F]"
                />
                {nameError && (
                  <p className="text-xs text-[#D9483B] mt-2">{nameError}</p>
                )}
                <p className="font-body text-xs text-[#77776F] mt-2.5 leading-relaxed">
                  Saved directly to browser localStorage. No sign-in or password
                  required.
                </p>
              </div>

              <button
                type="submit"
                className="wf-btn-lavender font-mono-tech text-xs font-semibold tracking-[0.12em] min-h-[44px] px-5 py-3 rounded-full inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>SAVE DISPLAY NAME</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
