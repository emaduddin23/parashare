import React, { useState } from 'react';
import { Clock, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import type { Language, ShareItem, UserProfile } from '../types';

interface BorrowModalProps {
  item: ShareItem;
  user: UserProfile;
  lang: Language;
  onClose: () => void;
  onSubmit: (durationHours: number, note: string, depositBdt: number, feeTotalBdt: number) => void;
}

export const BorrowModal: React.FC<BorrowModalProps> = ({
  item,
  user,
  lang,
  onClose,
  onSubmit,
}) => {
  const durationOptions =
    item.maxDurationHours <= 24
      ? [2, 4, 8, item.maxDurationHours].filter((v, i, a) => a.indexOf(v) === i)
      : [4, 24, 48, Math.min(72, item.maxDurationHours)].filter((v, i, a) => a.indexOf(v) === i);

  const [durationHours, setDurationHours] = useState<number>(durationOptions[0] ?? 4);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  // Anti-Theft & Deposit Calculation
  const isTierLocked = user.tier < item.minRequiredTier || item.replacementValueBdt > user.maxBorrowValueBdt;
  const zeroDepositApplied = user.tier === 3 && item.zeroDepositForTier3;
  const effectiveDeposit = zeroDepositApplied
    ? 0
    : user.tier === 1
      ? item.replacementValueBdt
      : item.depositBdt;

  const units = item.feeUnit === 'hour' ? durationHours : Math.max(1, Math.ceil(durationHours / 24));
  const feeTotal = item.pricingMode === 'micro_fee' ? item.feeBdt * units : 0;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTierLocked || user.isBlacklisted) return;
    if (note.trim().length < 5) {
      setError(
        lang === 'bn'
          ? 'কী কাজে লাগবে তা কমপক্ষে ৫ অক্ষরে লিখুন।'
          : 'Please write at least 5 characters explaining your purpose.'
      );
      return;
    }
    setError('');
    onSubmit(durationHours, note.trim(), effectiveDeposit, feeTotal);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="borrow-modal-title"
    >
      <div className="hc-card w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {item.category} · {item.neighborhood}
            </span>
            <h2 id="borrow-modal-title" className="mt-1.5 text-lg font-bold text-slate-900">
              {lang === 'bn' ? item.titleBn : item.title}
            </h2>
            <p className="text-xs text-slate-500">
              Owner: {item.ownerName} (Trust {item.ownerTrustScore}/100)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {user.isBlacklisted ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <div className="flex items-center gap-2 font-bold">
              <ShieldAlert className="h-5 w-5 text-rose-600" />
              Account Suspended (Non-Return / Blacklist)
            </div>
            <p className="mt-1">
              Borrowing is disabled due to an unresolved overdue/non-return dispute.
            </p>
          </div>
        ) : isTierLocked ? (
          <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-bold">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
              {lang === 'bn'
                ? 'Anti-Theft সুরক্ষা: এই আইটেমটি আপনার জন্য লক করা'
                : 'Anti-Theft Guard: Item Locked for Your Tier'}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              {lang === 'bn'
                ? `এই জিনিসটির মূল্য ৳${item.replacementValueBdt} (প্রয়োজন Tier ${item.minRequiredTier})। নতুন প্রতিবেশী (Tier ${user.tier}) সর্বোচ্চ ৳${user.maxBorrowValueBdt} মূল্যের জিনিস ধার নিতে পারেন।`
                : `Item value is ৳${item.replacementValueBdt.toLocaleString()} (requires Tier ${item.minRequiredTier}). As a Tier ${user.tier} New Neighbor, your borrow limit is ৳${user.maxBorrowValueBdt.toLocaleString()}. Complete 3+ on-time returns on smaller items to unlock!`}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                {lang === 'bn' ? 'বুঝেছি' : 'Got It'}
              </button>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={handleConfirm} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <Clock className="h-4 w-4 text-emerald-600" />
                {lang === 'bn' ? 'কত সময়ের জন্য প্রয়োজন?' : 'Select Borrow Duration'}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {durationOptions.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDurationHours(hrs)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
                      durationHours === hrs
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {hrs >= 24 ? `${hrs / 24} Day${hrs > 24 ? 's' : ''}` : `${hrs} Hours`}
                  </button>
                ))}
              </div>
            </div>

            <div className="hc-surface rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-600">
                  {lang === 'bn' ? 'ব্যবহার ফি:' : 'Usage Fee:'}
                </span>
                <span className="font-semibold text-slate-900">
                  {feeTotal === 0 ? 'BDT 0 (Free)' : `BDT ${feeTotal}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">
                  {lang === 'bn' ? 'ফেরতযোগ্য জামানত (Deposit):' : 'Refundable Security Deposit:'}
                </span>
                <span className="font-semibold text-emerald-700">
                  {zeroDepositApplied ? (
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> BDT 0 (Tier 3 Waived!)
                    </span>
                  ) : effectiveDeposit === 0 ? (
                    'BDT 0'
                  ) : (
                    `BDT ${effectiveDeposit} (100% Refundable)`
                  )}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-1.5 text-[11px] text-slate-500">
                {lang === 'bn'
                  ? 'হ্যান্ডওভারের সময় ৪-ডিজিট OTP ও কন্ডিশন চেকলিস্ট যাচাই করা হবে।'
                  : 'A 4-digit Handover OTP & Condition Checklist will be required at pickup.'}
              </div>
            </div>

            <div>
              <label htmlFor="borrow-note" className="mb-1 block text-xs font-semibold text-slate-700">
                {lang === 'bn' ? 'কী কাজে লাগবে *' : 'Purpose / Note for Neighbor *'}
              </label>
              <input
                id="borrow-note"
                type="text"
                required
                minLength={5}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'যেমন: দেয়ালে ফ্রেম লাগাবো, ২ ঘণ্টা পর ফেরত দেব'
                    : 'e.g., Mounting a bookshelf, will return by evening'
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {lang === 'bn' ? 'রিকোয়েস্ট পাঠান' : 'Send Borrow Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
