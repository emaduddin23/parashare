import React, { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles, Wrench, X } from 'lucide-react';
import type { Language, Repairer, ShareItem } from '../types';

interface SmartMatchModalProps {
  items: ShareItem[];
  repairers: Repairer[];
  lang: Language;
  onClose: () => void;
  onSelectItem: (item: ShareItem) => void;
  onGoToRepair: () => void;
}

const PRESET_TASKS_EN = [
  'Hang a wall photo frame or shelf',
  'Clean ceiling fan or AC filter',
  'Fix loose headphone or charger wire',
  'Need temporary wheelchair for elder',
  'Sewing curtain or cloth alteration',
];

const PRESET_TASKS_BN = [
  'দেয়ালে ফ্রেম বা শেলফ লাগাবো (drill)',
  'সিলিং ফ্যান বা এসি ফিল্টার পরিষ্কার (ladder)',
  'হেডফোন বা চার্জারের তার জোড়া লাগানো (wire)',
  'বয়স্কদের জন্য সাময়িক হুইলচেয়ার (wheelchair)',
  'পর্দা বা কাপড় সেলাই করা (sew)',
];

export const SmartMatchModal: React.FC<SmartMatchModalProps> = ({
  items,
  repairers,
  lang,
  onClose,
  onSelectItem,
  onGoToRepair,
}) => {
  const presets = lang === 'bn' ? PRESET_TASKS_BN : PRESET_TASKS_EN;
  const [query, setQuery] = useState(presets[0]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter((t) => t.length >= 2);

    const hasAny = (keywords: string[]) => keywords.some((kw) => q.includes(kw));

    const wantTools = hasAny([
      'frame', 'shelf', 'wall', 'drill', 'wrench', 'screw', 'hole',
      'ড্রিল', 'ফ্রেম', 'দেয়াল', 'শেলফ', 'স্ক্রু', 'রেঞ্চ', 'টুল',
    ]);
    const wantLadder = hasAny([
      'fan', 'ac', 'ceiling', 'ladder', 'paint', 'clean',
      'মই', 'ল্যাডার', 'ফ্যান', 'এসি', 'সিলিং', 'পরিষ্কার',
    ]);
    const wantElectronics = hasAny([
      'wire', 'headphone', 'charger', 'solder', 'multimeter', 'fix', 'electric',
      'তার', 'হেডফোন', 'চার্জার', 'সোল্ডার', 'মাল্টিমিটার', 'নষ্ট', 'জোড়া',
    ]);
    const wantMedical = hasAny([
      'wheelchair', 'elder', 'medical', 'patient', 'old',
      'হুইলচেয়ার', 'বয়স্ক', 'রোগী', 'মেডিকেল', 'অসুস্থ',
    ]);
    const wantSewing = hasAny([
      'sew', 'sewing', 'cloth', 'curtain', 'stitch', 'tailor',
      'সেলাই', 'কাপড়', 'পর্দা', 'মেশিন',
    ]);
    const wantBooks = hasAny([
      'book', 'study', 'exam', 'ssc', 'hsc', 'admission', 'read',
      'বই', 'পড়া', 'পরীক্ষা', 'ভর্তি',
    ]);
    const wantTent = hasAny([
      'tent', 'camp', 'camping', 'trip', 'outdoor',
      'টেন্ট', 'তাঁবু', 'ক্যাম্প', 'ভ্রমণ',
    ]);

    const matchedItems = items.filter((item) => {
      const hay = `${item.title} ${item.titleBn} ${item.description} ${item.category}`.toLowerCase();
      if (wantTools && (hay.includes('drill') || hay.includes('wrench') || item.category === 'Tools')) {
        return true;
      }
      if (wantLadder && (hay.includes('ladder') || item.category === 'Tools')) {
        return true;
      }
      if (wantElectronics && (hay.includes('multimeter') || hay.includes('solder') || item.category === 'Electronics')) {
        return true;
      }
      if (wantMedical && item.category === 'Medical') {
        return true;
      }
      if (wantSewing && (hay.includes('sewing') || hay.includes('সেলাই'))) {
        return true;
      }
      if (wantBooks && item.category === 'Books & Study') {
        return true;
      }
      if (wantTent && item.category === 'Event Gear') {
        return true;
      }
      return tokens.some((tok) => hay.includes(tok));
    });

    const matchedRepairers = repairers.filter((r) => {
      const hay = `${r.specialty} ${r.specialtyBn} ${r.name}`.toLowerCase();
      if (wantLadder || wantElectronics || wantSewing || hasAny(['pipe', 'plumb', 'পাইপ', 'মিস্ত্রি', 'রিপেয়ার', 'repair', 'cycle', 'সাইকেল'])) {
        if (hasAny(['pipe', 'plumb', 'পাইপ', 'কাঠ'])) return hay.includes('plumb') || hay.includes('carpentry');
        if (hasAny(['cycle', 'সাইকেল', 'wheelchair', 'হুইলচেয়ার'])) return hay.includes('bicycle') || hay.includes('welding');
        return hay.includes('electrical') || hay.includes('appliance');
      }
      return tokens.some((tok) => hay.includes(tok));
    });

    return {
      items: matchedItems.slice(0, 4),
      repairers: matchedRepairers.slice(0, 2),
    };
  }, [query, items, repairers]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-match-title"
    >
      <div className="hc-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 id="smart-match-title" className="text-base font-bold text-slate-900">
                {lang === 'bn' ? 'স্মার্ট টুল ও রিপেয়ার ম্যাচ' : 'Smart Task-to-Tool & Fixer Match'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'bn'
                  ? 'আপনার কাজের ধরন লিখুন, কাছাকাছি কোন টুল বা মিস্ত্রি আছে দেখুন'
                  : 'Describe what you want to do — find borrowable tools or local fixers'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'আপনার কাজের ধরন লিখুন...' : 'Describe your task...'}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />

          <div className="flex flex-wrap gap-1.5">
            {presets.map((task) => (
              <button
                key={task}
                type="button"
                onClick={() => setQuery(task)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  query === task
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {task}
              </button>
            ))}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {lang === 'bn'
                ? `সাজেস্ট করা জিনিস (${matches.items.length})`
                : `Recommended Borrowable Items (${matches.items.length})`}
            </h3>
            <div className="mt-2 space-y-2">
              {matches.items.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                  No exact tool match found — try posting on the Community Need Board!
                </p>
              ) : (
                matches.items.map((item) => (
                  <div
                    key={item.id}
                    className="hc-surface flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {lang === 'bn' ? item.titleBn : item.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.neighborhood} · Owner: {item.ownerName} · Status:{' '}
                        <span className="font-semibold capitalize">{item.status}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={item.status !== 'available'}
                      onClick={() => {
                        onClose();
                        onSelectItem(item);
                      }}
                      className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      {item.status === 'available' ? 'Request' : item.status}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {matches.repairers.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Or Hire a Verified Local Fixer
              </h3>
              <div className="mt-2 space-y-2">
                {matches.repairers.map((rep) => (
                  <div
                    key={rep.id}
                    className="hc-surface flex items-center justify-between rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Wrench className="h-4 w-4 text-indigo-600" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{rep.name}</p>
                        <p className="text-xs text-slate-500">
                          {rep.specialty} · From ৳{rep.startingFeeBdt}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToRepair();
                      }}
                      className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      View Fixer
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Handover Safety Checklist
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[11px]">
              <li>Verify 4-digit Handover OTP with neighbor before pickup.</li>
              <li>Check working condition & accessories together.</li>
              <li>Return on time to boost your Trust Score & unlock Tier 3 Zero-Deposit!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
