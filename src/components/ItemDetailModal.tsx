import React from 'react';
import { Leaf, Lock, MapPin, Pencil, ShieldAlert, ShieldCheck, User, X } from 'lucide-react';
import { translations } from '../i18n';
import type { Language, ShareItem, UserProfile } from '../types';

interface ItemDetailModalProps {
  item: ShareItem;
  user: UserProfile;
  distanceKm: number | null;
  isExactArea: boolean;
  lang: Language;
  onClose: () => void;
  onRequestBorrow: (item: ShareItem) => void;
  onEditItem?: (item: ShareItem) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  user,
  distanceKm,
  isExactArea,
  lang,
  onClose,
  onRequestBorrow,
  onEditItem,
}) => {
  const t = translations[lang];
  const isOwner = item.ownerId === user.id;
  const isLockedForUser =
    user.tier < item.minRequiredTier || item.replacementValueBdt > user.maxBorrowValueBdt;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      onClick={onClose}
    >
      <div
        className="hc-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {item.category}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                item.status === 'available'
                  ? 'bg-emerald-100 text-emerald-800'
                  : item.status === 'overdue'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-800'
              }`}
            >
              {item.status}
            </span>
            {distanceKm !== null && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isExactArea ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'
                }`}
              >
                {isExactArea
                  ? lang === 'bn'
                    ? 'আপনার এলাকা'
                    : 'Your Area'
                  : `${distanceKm} km`}
              </span>
            )}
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

        {item.imageUrl && (
          <div className="hc-surface mt-4 flex items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-2">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="max-h-72 w-auto max-w-full rounded-lg object-contain"
            />
          </div>
        )}

        <h2 id="item-detail-title" className="mt-4 text-xl font-extrabold text-slate-900">
          {lang === 'bn' ? item.titleBn : item.title}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>

        <div className="hc-surface mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-emerald-600" />
            <div>
              <p className="text-slate-500">{lang === 'bn' ? 'মালিক' : 'Owner'}</p>
              <p className="font-bold text-slate-900">
                {item.ownerName} ({item.ownerTrustScore}/100)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600" />
            <div>
              <p className="text-slate-500">{lang === 'bn' ? 'এলাকা' : 'Area'}</p>
              <p className="font-bold text-slate-900">{item.neighborhood}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <div>
              <p className="text-slate-500">{t.replacementValue}</p>
              <p className="font-bold text-slate-900">
                ৳{item.replacementValueBdt.toLocaleString()} (Tier {item.minRequiredTier}+)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-teal-600" />
            <div>
              <p className="text-slate-500">{t.co2Saved}</p>
              <p className="font-bold text-teal-700">
                -{item.co2SavedKg} kg · {item.timesShared}x shared
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
          <strong>{lang === 'bn' ? 'কন্ডিশন নোট:' : 'Condition Notes:'}</strong>{' '}
          {item.conditionNotes}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>

          {isOwner && onEditItem ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditItem(item);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <Pencil className="h-3.5 w-3.5" />
              {lang === 'bn' ? 'এডিট করুন' : 'Edit Item'}
            </button>
          ) : (
            <button
              type="button"
              disabled={item.status !== 'available'}
              onClick={() => {
                onClose();
                onRequestBorrow(item);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold transition ${
                item.status !== 'available'
                  ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                  : isLockedForUser
                    ? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isLockedForUser && item.status === 'available' ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  {t.lockedAntiTheft}
                </>
              ) : item.status === 'overdue' ? (
                <>
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Overdue
                </>
              ) : (
                t.borrowNow
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
