import React, { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Phone, Star, Wrench, X } from 'lucide-react';
import { translations } from '../i18n';
import type { Language, RepairBooking, Repairer, UserProfile } from '../types';

interface RepairHubTabProps {
  repairers: Repairer[];
  bookings: RepairBooking[];
  user: UserProfile;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  lang: Language;
  onBookRepair: (repairer: Repairer, issue: string, slot: string) => void;
}

export const RepairHubTab: React.FC<RepairHubTabProps> = ({
  repairers,
  bookings,
  user,
  isAuthenticated,
  onRequireAuth,
  lang,
  onBookRepair,
}) => {
  const t = translations[lang];
  const myBookings = bookings.filter((b) =>
    b.requesterId ? b.requesterId === user.id : b.requesterName === user.name
  );
  const [selectedRepairer, setSelectedRepairer] = useState<Repairer | null>(null);
  const [issue, setIssue] = useState('');
  const [slot, setSlot] = useState(
    lang === 'bn' ? 'আজ, বিকাল ৫:০০ - ৬:০০' : 'Today, 5:00 PM - 6:00 PM'
  );
  const [error, setError] = useState('');

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRepairer) return;
    if (issue.trim().length < 5) {
      setError(
        lang === 'bn'
          ? 'কী মেরামত করতে হবে তা কমপক্ষে ৫ অক্ষরে লিখুন।'
          : 'Please describe the repair issue (at least 5 characters).'
      );
      return;
    }
    setError('');
    onBookRepair(selectedRepairer, issue.trim(), slot);
    setSelectedRepairer(null);
    setIssue('');
  };

  return (
    <div className="space-y-6">
      <div className="hc-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 via-indigo-700 to-sky-700 px-5 py-4 text-white shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {lang === 'bn'
              ? `ভেরিফায়েড মিস্ত্রি: ${repairers.length} জন`
              : `${repairers.length} Verified Fixers`}
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold">
            {lang === 'bn'
              ? 'নষ্ট জিনিস ফেলবেন না — এলাকার ভেরিফায়েড মিস্ত্রির মাধ্যমে মেরামত করুন'
              : 'Repair First, Waste Less — Verified Neighborhood Fixers'}
          </h2>
          <p className="mt-0.5 text-xs text-indigo-100">
            {lang === 'bn'
              ? 'ইলেকট্রিক্যাল, সেলাই মেশিন, সাইকেল বা হোম অ্যাপ্লায়েন্স মেরামত করে টাকা ও পরিবেশ দুটোই বাঁচান।'
              : 'Fix appliances, tools, bicycles, and electronics locally instead of buying replacements.'}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {repairers.map((rep) => (
          <div
            key={rep.id}
            className="hc-card smooth-card flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-indigo-200 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Wrench className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-bold text-slate-900">{rep.name}</h3>
                      {rep.verified && (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600"
                          aria-label="Verified Fixer"
                        />
                      )}
                    </div>
                    <p className="text-xs font-medium text-indigo-700">
                      {lang === 'bn' ? rep.specialtyBn : rep.specialty}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {rep.rating} ({rep.jobsCompleted})
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {rep.neighborhood}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {lang === 'bn' ? 'গড় সাড়া:' : 'Avg response:'} {rep.responseTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {rep.phone}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs font-semibold text-slate-700">
                {lang === 'bn' ? 'ভিজিট / চেকআপ:' : 'Visit / Checkup:'}{' '}
                <strong>৳{rep.startingFeeBdt}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    onRequireAuth();
                    return;
                  }
                  setSelectedRepairer(rep);
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.bookRepair}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Repair Bookings (Only bookings made by the current user) */}
      {isAuthenticated && myBookings.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            {lang === 'bn'
              ? `সাম্প্রতিক রিপেয়ার বুকিং (${myBookings.length})`
              : `Recent Repair Bookings (${myBookings.length})`}
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {myBookings.map((b) => (
              <div
                key={b.id}
                id={`repair-card-${b.id}`}
                className="hc-card flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {b.repairerName} · <span className="text-indigo-700">{b.preferredSlot}</span>
                  </p>
                  <p className="mt-0.5 text-slate-600">{b.issue}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    b.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-indigo-100 text-indigo-800'
                  }`}
                >
                  {lang === 'bn'
                    ? b.status === 'completed'
                      ? 'সম্পন্ন'
                      : 'নিশ্চিত'
                    : b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Repair Booking Modal */}
      {selectedRepairer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="hc-card w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {lang === 'bn'
                  ? `${selectedRepairer.name}-কে বুক করুন`
                  : `Book ${selectedRepairer.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRepairer(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form noValidate onSubmit={handleBook} className="mt-4 space-y-3 text-sm">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'কী মেরামত করতে হবে? *' : 'What needs to be repaired? *'}
                </label>
                <textarea
                  required
                  rows={2}
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'যেমন: সিলিং ফ্যান আস্তে ঘুরছে, ক্যাপাসিটর চেক করতে হবে'
                      : 'e.g., Ceiling fan running slow, needs capacitor check'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'পছন্দের সময়' : 'Preferred Time'}
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                >
                  <option value={lang === 'bn' ? 'আজ, বিকাল ৫:০০ - ৬:০০' : 'Today, 5:00 PM - 6:00 PM'}>
                    {lang === 'bn' ? 'আজ, বিকাল ৫:০০ - ৬:০০' : 'Today, 5:00 PM - 6:00 PM'}
                  </option>
                  <option
                    value={
                      lang === 'bn'
                        ? 'আগামীকাল, সকাল ১০:০০ - দুপুর ১২:০০'
                        : 'Tomorrow, 10:00 AM - 12:00 PM'
                    }
                  >
                    {lang === 'bn'
                      ? 'আগামীকাল, সকাল ১০:০০ - দুপুর ১২:০০'
                      : 'Tomorrow, 10:00 AM - 12:00 PM'}
                  </option>
                  <option
                    value={
                      lang === 'bn' ? 'আগামীকাল, বিকাল ৪:০০ - ৬:০০' : 'Tomorrow, 4:00 PM - 6:00 PM'
                    }
                  >
                    {lang === 'bn'
                      ? 'আগামীকাল, বিকাল ৪:০০ - ৬:০০'
                      : 'Tomorrow, 4:00 PM - 6:00 PM'}
                  </option>
                </select>
              </div>
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRepairer(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-slate-700"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700"
                >
                  {lang === 'bn' ? 'বুকিং কনফার্ম করুন' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
