import React, { useState } from 'react';
import { Award, Car, Coins, Leaf, Lock, Recycle, Sliders, Trees, Wrench } from 'lucide-react';
import { translations } from '../i18n';
import type { Language, RepairBooking, ShareItem } from '../types';

interface EcoImpactTabProps {
  items: ShareItem[];
  repairBookings: RepairBooking[];
  isAuthenticated: boolean;
  onOpenAuth: () => void;
  lang: Language;
}

const SIMULATOR_PRESETS = [
  { key: 'tools', labelBn: 'পাওয়ার টুলস (~৳৫,০০০)', labelEn: 'Power Tools (~৳5,000)', avgBdt: 5000, co2Kg: 14 },
  { key: 'medical', labelBn: 'মেডিকেল গিয়ার (~৳১০,০০০)', labelEn: 'Medical Gear (~৳10,000)', avgBdt: 10000, co2Kg: 26 },
  { key: 'home', labelBn: 'হোম অ্যাপ্লায়েন্স (~৳৭,৫০০)', labelEn: 'Home Appliances (~৳7,500)', avgBdt: 7500, co2Kg: 19 },
] as const;

export const EcoImpactTab: React.FC<EcoImpactTabProps> = ({
  items,
  repairBookings,
  isAuthenticated,
  onOpenAuth,
  lang,
}) => {
  const t = translations[lang];

  // Interactive Savings Simulator state
  const [simCount, setSimCount] = useState<number>(5);
  const [simType, setSimType] = useState<'tools' | 'medical' | 'home'>('tools');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const totalShares = items.reduce((acc, item) => acc + item.timesShared, 0);
  const totalCo2Kg = Math.round(
    items.reduce((acc, item) => acc + item.co2SavedKg * Math.max(1, item.timesShared * 0.4), 0) +
      repairBookings.length * 11.5
  );
  const totalBdtSaved =
    items.reduce((acc, item) => acc + item.replacementValueBdt * Math.max(1, item.timesShared), 0) +
    repairBookings.length * 2400;

  // Real-world equivalencies
  const treesEquivalent = Math.max(1, Math.round(totalCo2Kg / 21));
  const carKmAvoided = Math.round(totalCo2Kg * 4.2);
  const wasteDivertedKg = Math.round(totalShares * 2.4 + repairBookings.length * 3.8);

  // Simulator calculation
  const selectedPreset =
    SIMULATOR_PRESETS.find((p) => p.key === simType) ?? SIMULATOR_PRESETS[0];
  const simYearlyBdt = simCount * selectedPreset.avgBdt;
  const simYearlyCo2 = simCount * selectedPreset.co2Kg;

  // 6-month trend data (scaled dynamically with current totals)
  const monthlyTrend = [
    { month: lang === 'bn' ? 'জুলাই' : 'Jul', factor: 0.11 },
    { month: lang === 'bn' ? 'আগস্ট' : 'Aug', factor: 0.14 },
    { month: lang === 'bn' ? 'সেপ্টেঃ' : 'Sep', factor: 0.16 },
    { month: lang === 'bn' ? 'অক্টোঃ' : 'Oct', factor: 0.18 },
    { month: lang === 'bn' ? 'নভেঃ' : 'Nov', factor: 0.19 },
    { month: lang === 'bn' ? 'ডিসেঃ' : 'Dec', factor: 0.22 },
  ].map((m) => ({
    month: m.month,
    co2: Math.round(totalCo2Kg * m.factor),
    bdt: Math.round(totalBdtSaved * m.factor),
    pct: Math.round((m.factor / 0.22) * 100),
  }));

  // Area-wise Green Ranking
  const areaStats = items.reduce<Record<string, { shares: number; co2: number }>>((acc, item) => {
    const prev = acc[item.neighborhood] ?? { shares: 0, co2: 0 };
    acc[item.neighborhood] = {
      shares: prev.shares + item.timesShared,
      co2: Math.round((prev.co2 + item.co2SavedKg * Math.max(1, item.timesShared * 0.4)) * 10) / 10,
    };
    return acc;
  }, {});
  const sortedAreas = Object.entries(areaStats).sort((a, b) => b[1].co2 - a[1].co2);
  const maxAreaCo2 = Math.max(1, ...sortedAreas.map(([, v]) => v.co2));

  const leaderboard = [
    { name: 'Nusrat Jahan', area: 'Dhanmondi 27', score: 96, shares: 19, badge: 'Eco Champion' },
    { name: 'Farhana Kabir', area: 'Kalabagan', score: 91, shares: 16, badge: 'Green Pillar' },
    { name: 'Tanvir Ahmed', area: 'Uttara Sector 7', score: 94, shares: 13, badge: 'Zero-Waste Hero' },
    { name: 'Mahmudul Hasan', area: 'Mirpur 10', score: 89, shares: 8, badge: 'Active Sharer' },
  ];

  return (
    <div className="space-y-6">
      {/* Modern Eco Impact Hero Header */}
      <div className="hc-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200/70 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 px-5 py-4 text-white shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            <Leaf className="h-3.5 w-3.5" />
            {lang === 'bn' ? 'জিরো-ওয়েস্ট কমিউনিটি ইমপ্যাক্ট' : 'Zero-Waste Community Impact'}
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold">
            {lang === 'bn'
              ? 'পাড়াশেয়ারের মাধ্যমে পরিবেশ ও টাকা সাশ্রয়ের লাইভ হিসাব'
              : 'Live Community Money & Carbon Savings Dashboard'}
          </h2>
        </div>
        <div className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold">
          {lang === 'bn' ? `মোট CO2 সাশ্রয়: ${totalCo2Kg} kg` : `${totalCo2Kg} kg CO2 Prevented`}
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="hc-card smooth-card rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-800">{t.bdtSaved}</span>
            <Coins className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-950">
            ৳{totalBdtSaved.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            {lang === 'bn' ? 'অপ্রয়োজনীয় কেনাকাটা সাশ্রয়' : 'Avoided duplicate purchases'}
          </p>
        </div>

        <div className="hc-card smooth-card rounded-2xl border border-teal-200 bg-teal-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-teal-800">{t.co2Saved}</span>
            <Leaf className="h-5 w-5 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-teal-950">{totalCo2Kg} kg</p>
          <p className="mt-1 text-xs text-teal-700">
            {lang === 'bn' ? 'কার্বন নিঃসরণ কমানো হয়েছে' : 'Carbon footprint reduced'}
          </p>
        </div>

        <div className="hc-card smooth-card rounded-2xl border border-sky-200 bg-sky-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-sky-800">{t.itemsSharedLabel}</span>
            <Recycle className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-sky-950">{totalShares}</p>
          <p className="mt-1 text-xs text-sky-700">
            {lang === 'bn' ? `${items.length}টি শেয়ারযোগ্য জিনিস` : `Across ${items.length} items`}
          </p>
        </div>

        <div className="hc-card smooth-card rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-indigo-800">{t.repairsDone}</span>
            <Wrench className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-indigo-950">{repairBookings.length}</p>
          <p className="mt-1 text-xs text-indigo-700">
            {lang === 'bn' ? 'জিরো-ওয়েস্ট লোকাল মেরামত' : 'Zero-waste local repairs'}
          </p>
        </div>
      </div>

      {/* Real-World Eco Equivalency Banner */}
      <section className="hc-card rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 p-5">
        <h3 className="text-sm font-extrabold text-emerald-950">
          {lang === 'bn'
            ? 'বাস্তব জীবনে আমাদের এই প্রভাবের অর্থ কী?'
            : 'What This Community Impact Means in Real Life'}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="hc-surface flex items-center gap-3 rounded-xl border border-emerald-200 bg-white/90 p-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Trees className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-slate-900">
                {treesEquivalent} {lang === 'bn' ? 'টি গাছ' : 'Trees'}
              </p>
              <p className="text-[11px] text-slate-600">
                {lang === 'bn' ? '১ বছরের অক্সিজেন সমতুল্য' : 'Annual CO2 absorption'}
              </p>
            </div>
          </div>

          <div className="hc-surface flex items-center gap-3 rounded-xl border border-sky-200 bg-white/90 p-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Car className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-slate-900">
                {carKmAvoided.toLocaleString()} km
              </p>
              <p className="text-[11px] text-slate-600">
                {lang === 'bn' ? 'গাড়ির ধোঁয়া কমানো হয়েছে' : 'Car driving emissions avoided'}
              </p>
            </div>
          </div>

          <div className="hc-surface flex items-center gap-3 rounded-xl border border-teal-200 bg-white/90 p-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
              <Recycle className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-slate-900">{wasteDivertedKg} kg</p>
              <p className="text-[11px] text-slate-600">
                {lang === 'bn' ? 'ই-বর্জ্য ও আবর্জনা রোধ' : 'E-waste & landfill diverted'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 6-Month Chart + Borrow vs Buy Simulator */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 6-Month Interactive Trend Chart */}
        <section className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'bn' ? '৬ মাসের গ্রিন ইমপ্যাক্ট গ্রোথ' : '6-Month Eco-Impact Trend'}
            </h3>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              {lang === 'bn' ? 'হোভার করে দেখুন' : 'Hover bars'}
            </span>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-3 px-2">
            {monthlyTrend.map((m, idx) => (
              <div
                key={m.month}
                onMouseEnter={() => setHoveredMonth(idx)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="relative flex flex-1 flex-col items-center gap-2"
              >
                {hoveredMonth === idx && (
                  <div className="absolute -top-12 z-10 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
                    {m.co2} kg CO2 · ৳{m.bdt.toLocaleString()}
                  </div>
                )}
                <div className="flex h-32 w-full items-end justify-center rounded-t-xl bg-slate-50">
                  <div
                    className={`w-full max-w-[36px] rounded-t-xl transition-all duration-200 ${
                      hoveredMonth === idx ? 'bg-emerald-500' : 'bg-emerald-600'
                    }`}
                    style={{ height: `${Math.max(18, m.pct)}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-600">{m.month}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Borrow vs Buy Savings Simulator */}
        <section className="hc-card rounded-2xl border border-indigo-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'bn'
                ? '"কিনব না, ধার নেব" — সাশ্রয় ক্যালকুলেটর'
                : '"Borrow Instead of Buy" Savings Simulator'}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'bn'
              ? 'স্লাইডার সরিয়ে দেখুন বছরে কত টাকা ও CO2 বাঁচাতে পারেন:'
              : 'Adjust the slider to estimate your yearly money & carbon savings:'}
          </p>

          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {SIMULATOR_PRESETS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSimType(p.key)}
                  className={`rounded-xl border px-2 py-2 font-semibold transition-colors ${
                    simType === p.key
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {lang === 'bn' ? p.labelBn : p.labelEn}
                </button>
              ))}
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-bold text-slate-700">
                <span>
                  {lang === 'bn' ? 'বছরে ধার নেওয়া জিনিস:' : 'Items borrowed per year:'}
                </span>
                <span className="text-indigo-700">
                  {simCount} {lang === 'bn' ? 'টি' : 'items'}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                value={simCount}
                onChange={(e) => setSimCount(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="hc-surface grid grid-cols-2 gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-center">
              <div>
                <p className="text-[11px] font-semibold text-slate-600">
                  {lang === 'bn' ? 'বার্ষিক টাকা সাশ্রয়' : 'Yearly BDT Saved'}
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-indigo-800">
                  ৳{simYearlyBdt.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-600">
                  {lang === 'bn' ? 'বার্ষিক CO2 সাশ্রয়' : 'Yearly CO2 Saved'}
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-emerald-700">
                  {simYearlyCo2} kg
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Area-Wise Green Ranking + Top Contributors */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-bold text-slate-900">
            {lang === 'bn' ? 'এলাকাভিত্তিক গ্রিন র‍্যাংকিং' : 'Neighborhood Green Ranking'}
          </h3>
          <div className="mt-4 space-y-3">
            {sortedAreas.map(([area, stat]) => (
              <div key={area}>
                <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                  <span>{area}</span>
                  <span>
                    {stat.shares} shares · {stat.co2} kg CO2
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all"
                    style={{ width: `${Math.round((stat.co2 / maxAreaCo2) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'bn' ? 'সেরা প্রতিবেশী ও Eco-Badge' : 'Top Contributors & Eco Badges'}
            </h3>
          </div>
          {isAuthenticated ? (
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
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {person.badge}
                    </span>
                    <p className="mt-0.5 font-semibold text-slate-600">{person.shares} shares</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="hc-surface mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <Lock className="h-6 w-6 text-slate-400" />
              <p className="mt-2 text-xs font-bold text-slate-800">
                {lang === 'bn'
                  ? 'প্রতিবেশীদের প্রাইভেসি সুরক্ষিত'
                  : 'Neighbor Privacy Protected'}
              </p>
              <p className="mt-1 max-w-xs text-[11px] text-slate-500">
                {lang === 'bn'
                  ? 'গেস্টদের জন্য শুধু পাড়ার সামগ্রিক ও এলাকাভিত্তিক ডাটা দেখানো হয়। ব্যক্তিগত লিডারবোর্ড দেখতে সাইন ইন করুন।'
                  : 'Only neighborhood aggregates are shown to guests. Sign in to view individual contributors.'}
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {lang === 'bn' ? 'সাইন ইন করুন' : 'Sign In to View'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
