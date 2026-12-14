import React, { useEffect, useRef, useState } from 'react';
import { X, Minus, AlertCircle } from 'lucide-react';
import {
  formatCredits,
  parsePositiveCreditAmount,
  roundCredits,
} from '../utils/walletService';

interface SpendCreditsModalProps {
  isOpen: boolean;
  currentBalance: number;
  onClose: () => void;
  onConfirm: (amount: string, description: string) => { ok: boolean; error?: string };
}

const QUICK_SPEND_OPTIONS = [1, 2, 5, 10];

export const SpendCreditsModal: React.FC<SpendCreditsModalProps> = ({
  isOpen,
  currentBalance,
  onClose,
  onConfirm,
}) => {
  const [amountInput, setAmountInput] = useState<string>('5');
  const [descriptionInput, setDescriptionInput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAmountInput(currentBalance >= 5 ? '5' : '1');
      setDescriptionInput('');
      setError('');
      setIsSubmitting(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen, currentBalance]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedCheck = parsePositiveCreditAmount(amountInput);
  const previewSpend = parsedCheck.valid ? parsedCheck.amount : 0;
  const previewRemaining = roundCredits(currentBalance - previewSpend);
  const exceedsBalance = previewSpend > currentBalance;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const check = parsePositiveCreditAmount(amountInput);
    if (!check.valid) {
      setError(check.error || 'Please enter a valid positive credit amount.');
      return;
    }

    if (!descriptionInput.trim()) {
      setError('Please enter a description or purpose for this transaction.');
      return;
    }

    if (check.amount > currentBalance) {
      setError(
        `Insufficient balance. You have ${formatCredits(currentBalance)} credits available.`
      );
      return;
    }

    setIsSubmitting(true);
    const result = onConfirm(amountInput, descriptionInput);
    if (!result.ok) {
      setError(result.error || 'Transaction could not be completed.');
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spend-credits-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="wf-card-cream w-full max-w-md rounded-[28px] p-6 sm:p-7 relative shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#D9483B] font-semibold">
              OUTBOUND CREDIT PAYMENT
            </p>
            <h3
              id="spend-credits-title"
              className="font-editorial text-3xl font-medium tracking-tight text-[#1A1A1A] mt-1"
            >
              SPEND YOUR CREDITS
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Spend Credits modal"
            className="w-9 h-9 rounded-full wf-btn-outline flex items-center justify-center text-[#1A1A1A] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <span className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F] mb-2.5">
              QUICK AMOUNT
            </span>
            <div className="grid grid-cols-4 gap-2.5">
              {QUICK_SPEND_OPTIONS.map((val) => {
                const isSelected = Number(amountInput) === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setAmountInput(String(val));
                      setError('');
                    }}
                    className={`min-h-[44px] rounded-full font-mono-tech text-sm font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1A1A1A] text-[#FFFFEB]'
                        : 'wf-btn-outline text-[#1A1A1A]'
                    }`}
                  >
                    -{val}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="spend-credit-amount"
              className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F] mb-2"
            >
              CREDIT AMOUNT
            </label>
            <input
              ref={inputRef}
              id="spend-credit-amount"
              type="number"
              step="any"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter amount to spend"
              className="w-full wf-input rounded-2xl px-4 py-3.5 font-mono-tech text-base text-[#1A1A1A] placeholder:text-[#77776F]"
            />
          </div>

          <div>
            <label
              htmlFor="spend-credit-description"
              className="block font-mono-tech text-[11px] tracking-[0.14em] text-[#77776F] mb-2"
            >
              DESCRIPTION OR PURPOSE
            </label>
            <input
              id="spend-credit-description"
              type="text"
              maxLength={90}
              value={descriptionInput}
              onChange={(e) => {
                setDescriptionInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Cloud Compute Credits / API Usage"
              className="w-full wf-input rounded-2xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#77776F]"
            />
          </div>

          <div className="rounded-2xl bg-[#F7F6EF] border border-[#E2E1D7] p-4 space-y-2.5 font-mono-tech text-xs">
            <div className="flex items-center justify-between text-[#77776F]">
              <span>Current Balance</span>
              <span className="tabular-nums font-medium text-[#1A1A1A]">
                {formatCredits(currentBalance)} CREDITS
              </span>
            </div>
            <div className="flex items-center justify-between text-[#D9483B]">
              <span>Credits Being Spent</span>
              <span className="tabular-nums font-semibold">
                -{formatCredits(previewSpend)} CREDITS
              </span>
            </div>
            <div className="pt-2 border-t border-[#E2E1D7] flex items-center justify-between text-sm font-semibold">
              <span className="text-[#1A1A1A]">Remaining Balance</span>
              <span
                className={`tabular-nums ${
                  exceedsBalance ? 'text-[#D9483B]' : 'text-[#034F46]'
                }`}
              >
                {exceedsBalance
                  ? 'INSUFFICIENT BALANCE'
                  : `${formatCredits(previewRemaining)} CREDITS`}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl bg-[#D9483B]/10 border border-[#D9483B]/30 px-3.5 py-2.5 text-xs text-[#B91C1C]"
            >
              <AlertCircle className="w-4 h-4 text-[#D9483B] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-full wf-btn-outline font-mono-tech text-xs font-semibold tracking-[0.12em] cursor-pointer"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-[1.5] min-h-[46px] rounded-full wf-btn-green font-mono-tech text-xs font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Minus className="w-4 h-4" />
              <span>CONFIRM PAYMENT</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
