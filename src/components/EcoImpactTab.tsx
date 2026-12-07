import React from 'react';
import { Award, Coins, Leaf, Recycle, Wrench } from 'lucide-react';
import { translations } from '../i18n';
import type { Language, RepairBooking, ShareItem } from '../types';

interface EcoImpactTabProps {
  items: ShareItem[];
  repairBookings: RepairBooking[];
  lang: Language;
}

export const EcoImpactTab: React.FC<EcoImpactTabProps> = ({
  items,
  repairBookings,
  lang,
}) => {
  const t = translations[lang];

  const totalShares = items.reduce((acc, item) => acc + item.timesShared, 0);
  const totalCo2Kg = Math.round(
    items.reduce((acc, item) => acc + item.co2SavedKg * Math.max(1, item.timesShared * 0.4), 0) +
      repairBookings.length * 11.5
  );
  const totalBdtSaved =
    items.reduce((acc, item) => acc + item.replacementValueBdt * Math.max(1, item.timesShared), 0) +
    repairBookings.length * 2400;

  const categoryStats = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + item.timesShared;
    return acc;
  }, {});

  const maxCatShares = Math.max(1, ...Object.values(categoryStats));

  const leaderboard = [
    { name: 'Nusrat Jahan', area: 'Dhanmondi 27', score: 96, shares: 19, co2: '74 kg' },
    { name: 'Farhana Kabir', area: 'Dhanmondi 27', score: 91, shares: 16, co2: '58 kg' },
    { name: 'Tanvir Ahmed', area: 'Uttara Sector 7', score: 94, shares: 13, co2: '49 kg' },
    { name: 'Mahmudul Hasan', area: 'Mirpur 10', score: 89, shares: 8, co2: '31 kg' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="hc-card rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-800">{t.bdtSaved}</span>
            <Coins className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-950">
            ৳{totalBdtSaved.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-700">Avoided duplicate purchases</p>
        </div>

        <div className="hc-card rounded-2xl border border-teal-200 bg-teal-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-teal-800">{t.co2Saved}</span>
            <Leaf className="h-5 w-5 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-teal-950">{totalCo2Kg} kg</p>
          <p className="mt-1 text-xs text-teal-700">Equivalent to ~{Math.round(totalCo2Kg / 21)} trees/yr</p>
        </div>

        <div className="hc-card rounded-2xl border border-sky-200 bg-sky-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-sky-800">{t.itemsSharedLabel}</span>
            <Recycle className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sky-950">{totalShares}</p>
          <p className="mt-1 text-xs text-sky-700">Across {items.length} neighborhood items</p>
        </div>

        <div className="hc-card rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-indigo-800">{t.repairsDone}</span>
            <Wrench className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-indigo-950">{repairBookings.length}</p>
          <p className="mt-1 text-xs text-indigo-700">Zero-waste local repairs</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category Breakdown */}
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-bold text-slate-900">
            {lang === 'bn' ? 'ক্যাটাগরি অনুযায়ী শেয়ারিং' : 'Sharing Activity by Category'}
          </h3>
          <div className="mt-4 space-y-3">
            {Object.entries(categoryStats).map(([cat, count]) => (
              <div key={cat}>
                <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                  <span>{cat}</span>
                  <span>{count} shares</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${Math.round((count / maxCatShares) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Neighborhood Leaderboard */}
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'bn' ? 'সেরা প্রতিবেশী লিডারবোর্ড' : 'Top Trusted Contributors'}
            </h3>
          </div>
          <div className="mt-4 space-y-2.5">
            {leaderboard.map((person, idx) => (
              <div
                key={person.name}
                className="hc-surface flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">{person.name}</p>
                    <p className="text-slate-500">
                      {person.area} · Trust {person.score}/100
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-700">{person.shares} shares</p>
                  <p className="text-slate-500">{person.co2} CO2</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
