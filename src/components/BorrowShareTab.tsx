import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Cpu,
  HeartPulse,
  Home,
  Lock,
  MapPin,
  Search,
  ShieldAlert,
  Tent,
  Wrench,
} from 'lucide-react';
import { useParaShare } from '../context/ParaShareContext';
import { AREA_COORDS } from '../data/demoData';
import { translations } from '../i18n';
import type { ItemCategory, Language, ShareItem, UserProfile } from '../types';
import { haversineDistanceKm } from '../utils/locationApi';
import { AreaAutocomplete } from './AreaAutocomplete';
import { ItemDetailModal } from './ItemDetailModal';

interface BorrowShareTabProps {
  items: ShareItem[];
  activeUser: UserProfile;
  lang: Language;
  onRequestBorrow: (item: ShareItem) => void;
  onEditItem: (item: ShareItem) => void;
}

const CATEGORY_VISUAL: Record<
  ItemCategory,
  { icon: React.FC<{ className?: string }>; bg: string; iconColor: string }
> = {
  Tools: { icon: Wrench, bg: 'from-sky-50 to-indigo-50', iconColor: 'text-indigo-500' },
  Medical: { icon: HeartPulse, bg: 'from-rose-50 to-orange-50', iconColor: 'text-rose-500' },
  'Home & Garden': { icon: Home, bg: 'from-emerald-50 to-teal-50', iconColor: 'text-emerald-600' },
  Electronics: { icon: Cpu, bg: 'from-purple-50 to-indigo-50', iconColor: 'text-purple-500' },
  'Books & Study': { icon: BookOpen, bg: 'from-amber-50 to-yellow-50', iconColor: 'text-amber-600' },
  'Event Gear': { icon: Tent, bg: 'from-teal-50 to-cyan-50', iconColor: 'text-teal-600' },
};

export const BorrowShareTab: React.FC<BorrowShareTabProps> = ({
  items,
  activeUser,
  lang,
  onRequestBorrow,
  onEditItem,
}) => {
  const t = translations[lang];
  const { triggerLoader } = useParaShare();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ItemCategory>('All');
  const [areaFilter, setAreaFilter] = useState<string>('All');
  const [areaCoords, setAreaCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [detailEntry, setDetailEntry] = useState<{
    item: ShareItem;
    distanceKm: number | null;
    isExactArea: boolean;
  } | null>(null);

  const handleToggleAvailableOnly = (checked: boolean) => {
    triggerLoader(250);
    setAvailableOnly(checked);
  };

  const filteredItems = useMemo(() => {
    const selectedCoords =
      areaFilter !== 'All' ? areaCoords ?? AREA_COORDS[areaFilter] ?? null : null;

    const matched = items
      .filter((item) => {
        if (availableOnly && item.status !== 'available') return false;
        if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const hay =
            `${item.title} ${item.titleBn} ${item.description} ${item.category} ${item.neighborhood}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((item) => {
        let distanceKm: number | null = null;
        let isExactArea = false;

        if (areaFilter !== 'All') {
          if (item.neighborhood.toLowerCase() === areaFilter.toLowerCase()) {
            distanceKm = 0;
            isExactArea = true;
          } else if (selectedCoords) {
            const itemCoords =
              item.lat !== undefined && item.lon !== undefined
                ? { lat: item.lat, lon: item.lon }
                : AREA_COORDS[item.neighborhood] ?? null;
            if (itemCoords) {
              distanceKm = haversineDistanceKm(
                selectedCoords.lat,
                selectedCoords.lon,
                itemCoords.lat,
                itemCoords.lon
              );
            }
          }
        }
        return { item, distanceKm, isExactArea };
      })
      .filter(({ isExactArea, distanceKm }) => {
        if (areaFilter === 'All') return true;
        if (isExactArea) return true;
        if (distanceKm !== null && distanceKm <= 15) return true;
        return false;
      });

    if (areaFilter !== 'All') {
      matched.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }

    return matched;
  }, [items, availableOnly, categoryFilter, areaFilter, areaCoords, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Modern Community Hero Strip */}
      <div className="hc-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-5 py-4 text-white shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            {lang === 'bn' ? 'এলাকাভিত্তিক নিরাপদ শেয়ারিং নেটওয়ার্ক' : 'Verified Neighborhood Sharing'}
          </div>
          <h2 className="mt-1.5 text-base font-extrabold sm:text-lg">
            {lang === 'bn'
              ? 'কেনার আগে প্রতিবেশীর কাছ থেকে ধার নিন — টাকা ও পরিবেশ বাঁচান'
              : 'Borrow From Neighbors Before Buying — Save Money & Planet'}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="rounded-xl bg-white/15 px-3 py-1.5">
            {lang === 'bn' ? `মোট আইটেম: ${items.length}` : `${items.length} Items`}
          </span>
          <span className="rounded-xl bg-white/15 px-3 py-1.5">
            {lang === 'bn' ? '৫-স্তরের Anti-Theft' : '5-Layer Anti-Theft'}
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="hc-card flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            triggerLoader(220);
            setCategoryFilter(e.target.value as 'All' | ItemCategory);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="All">{t.allCategories}</option>
          <option value="Tools">Tools</option>
          <option value="Medical">Medical</option>
          <option value="Home & Garden">Home & Garden</option>
          <option value="Electronics">Electronics</option>
          <option value="Books & Study">Books & Study</option>
          <option value="Event Gear">Event Gear</option>
        </select>

        <AreaAutocomplete
          value={areaFilter === 'All' ? '' : areaFilter}
          placeholder={lang === 'bn' ? 'যেকোনো এলাকা খুঁজুন...' : 'Search any area in BD...'}
          allowClear
          className="min-w-[210px]"
          onSelect={(loc) => {
            triggerLoader(250);
            setAreaFilter(loc.name);
            setAreaCoords({ lat: loc.lat, lon: loc.lon });
          }}
          onClear={() => {
            setAreaFilter('All');
            setAreaCoords(null);
          }}
        />

        <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => handleToggleAvailableOnly(e.target.checked)}
            className="rounded text-emerald-600"
          />
          {t.availableOnly}
        </label>
      </div>

      {/* Area Proximity Banner */}
      {areaFilter !== 'All' && (
        <div className="hc-surface flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs text-emerald-900">
          <span>
            <MapPin className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
            {lang === 'bn'
              ? `${areaFilter} এবং আশেপাশের এলাকার ${filteredItems.length}টি জিনিস দেখানো হচ্ছে (দূরত্ব অনুযায়ী)`
              : `Showing ${filteredItems.length} items in ${areaFilter} and nearby areas (sorted by distance)`}
          </span>
          <button
            type="button"
            onClick={() => {
              setAreaFilter('All');
              setAreaCoords(null);
            }}
            className="font-bold text-emerald-700 underline hover:text-emerald-900"
          >
            {lang === 'bn' ? 'সব এলাকা' : 'Show All'}
          </button>
        </div>
      )}

      {/* Items Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map(({ item, distanceKm, isExactArea }) => {
          const isLockedForUser =
            activeUser.tier < item.minRequiredTier ||
            item.replacementValueBdt > activeUser.maxBorrowValueBdt;

          return (
            <article
              key={item.id}
              id={`item-card-${item.id}`}
              onClick={() => setDetailEntry({ item, distanceKm, isExactArea })}
              className="hc-card smooth-card flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-emerald-200 hover:shadow-md"
            >
              <div>
                {item.imageUrl ? (
                  <div className="hc-surface mb-3 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-1.5">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full w-auto max-w-full rounded-lg object-contain"
                    />
                  </div>
                ) : (
                  (() => {
                    const visual = CATEGORY_VISUAL[item.category];
                    const CatIcon = visual.icon;
                    return (
                      <div
                        className={`hc-surface mb-3 flex h-44 flex-col items-center justify-center rounded-xl bg-gradient-to-br ${visual.bg} p-4`}
                      >
                        <CatIcon className={`h-11 w-11 ${visual.iconColor} opacity-85`} />
                        <span className="mt-2 text-[11px] font-semibold text-slate-500">
                          {item.category}
                        </span>
                      </div>
                    );
                  })()
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {item.category}
                    </span>
                    {areaFilter !== 'All' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isExactArea
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {isExactArea
                          ? lang === 'bn'
                            ? 'আপনার এলাকা'
                            : 'Your Area'
                          : lang === 'bn'
                            ? `কাছাকাছি · ${distanceKm} km`
                            : `Nearby · ${distanceKm} km`}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      item.status === 'available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'overdue'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {lang === 'bn'
                      ? item.status === 'available'
                        ? 'পাওয়া যাচ্ছে'
                        : item.status === 'reserved'
                          ? 'অনুমোদনের অপেক্ষায়'
                          : item.status === 'borrowed'
                            ? 'ধার দেওয়া'
                            : 'মেয়াদোত্তীর্ণ'
                      : item.status}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-slate-900">
                  {lang === 'bn' ? item.titleBn : item.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  {item.pricingMode === 'free' && (
                    <span className="rounded-lg bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                      {t.freeShare}
                    </span>
                  )}
                  {item.pricingMode === 'deposit_only' && (
                    <span className="rounded-lg bg-sky-50 px-2 py-0.5 font-semibold text-sky-700">
                      Free · Deposit ৳{item.depositBdt}
                    </span>
                  )}
                  {item.pricingMode === 'micro_fee' && (
                    <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                      ৳{item.feeBdt}/{item.feeUnit} · Deposit ৳{item.depositBdt}
                    </span>
                  )}
                  <span className="rounded-lg bg-teal-50 px-2 py-0.5 font-semibold text-teal-700">
                    -{item.co2SavedKg} kg CO2
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {item.neighborhood} · {item.ownerName}
                  </span>
                  <span>
                    {t.replacementValue}: ৳{item.replacementValueBdt.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={item.status !== 'available'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRequestBorrow(item);
                  }}
                  className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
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
                  ) : item.status === 'reserved' ? (
                    lang === 'bn' ? (
                      'অনুমোদনের অপেক্ষায় (বুকড)'
                    ) : (
                      'Pending Approval (Reserved)'
                    )
                  ) : item.status === 'borrowed' ? (
                    lang === 'bn' ? (
                      'বর্তমানে ধার দেওয়া আছে'
                    ) : (
                      'Currently Borrowed'
                    )
                  ) : item.status === 'overdue' ? (
                    <>
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {lang === 'bn' ? 'মেয়াদোত্তীর্ণ (প্যানেল দেখুন)' : 'Overdue (See Panel)'}
                    </>
                  ) : (
                    t.borrowNow
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="hc-card rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-700">
            {lang === 'bn'
              ? 'এই সার্চ বা এলাকায় কোনো জিনিস পাওয়া যায়নি।'
              : 'No items match your current search or area filter.'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'bn'
              ? 'অন্য ক্যাটাগরি বা এলাকা দিয়ে চেষ্টা করুন, অথবা প্রয়োজন বোর্ডে পোস্ট করুন।'
              : 'Try another category/area or post a request on the Need Board.'}
          </p>
        </div>
      )}

      {detailEntry && (
        <ItemDetailModal
          item={detailEntry.item}
          user={activeUser}
          distanceKm={detailEntry.distanceKm}
          isExactArea={detailEntry.isExactArea}
          lang={lang}
          onClose={() => setDetailEntry(null)}
          onRequestBorrow={onRequestBorrow}
          onEditItem={onEditItem}
        />
      )}
    </div>
  );
};
