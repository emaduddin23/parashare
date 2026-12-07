import React, { useState } from 'react';
import { CheckCircle2, HandHeart, MapPin, Plus, X } from 'lucide-react';
import { translations } from '../i18n';
import type { Language, NeedPost, UserProfile } from '../types';

interface NeedBoardTabProps {
  needs: NeedPost[];
  user: UserProfile;
  lang: Language;
  onAddNeed: (post: NeedPost) => void;
  onFulfillNeed: (needId: string) => void;
}

export const NeedBoardTab: React.FC<NeedBoardTabProps> = ({
  needs,
  user,
  lang,
  onAddNeed,
  onFulfillNeed,
}) => {
  const t = translations[lang];
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [neededDuration, setNeededDuration] = useState('4 Hours');
  const [urgency, setUrgency] = useState<'urgent' | 'normal'>('normal');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError(lang === 'bn' ? 'কী প্রয়োজন তা স্পষ্টভাবে লিখুন।' : 'Please enter what you need.');
      return;
    }
    if (details.trim().length < 5) {
      setError(
        lang === 'bn'
          ? 'বিস্তারিত কমপক্ষে ৫ অক্ষরে লিখুন।'
          : 'Please enter details (at least 5 characters).'
      );
      return;
    }
    setError('');
    onAddNeed({
      id: `need-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      neighborhood: user.neighborhood,
      title: title.trim(),
      details: details.trim() || 'Will pick up and return on time with Handover OTP.',
      neededDuration,
      urgency,
      status: 'open',
      createdAt: 'Just now',
    });
    setShowModal(false);
    setTitle('');
    setDetails('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {lang === 'bn' ? 'কমিউনিটি "প্রয়োজন" বোর্ড' : 'Community "Need Something?" Board'}
          </h2>
          <p className="text-sm text-slate-600">
            {lang === 'bn'
              ? 'জরুরি কোনো জিনিস দরকার? পোস্ট করুন, প্রতিবেশীরা সাহায্য করবেন।'
              : 'Ask your verified neighborhood circle before buying something you only need once.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          {t.postNeed}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {needs.map((post) => (
          <div
            key={post.id}
            className="hc-card smooth-card flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-emerald-200 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    post.status === 'fulfilled'
                      ? 'bg-emerald-100 text-emerald-800'
                      : post.urgency === 'urgent'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {post.status === 'fulfilled' ? t.fulfilled : post.urgency}
                </span>
                <span className="text-xs text-slate-400">{post.createdAt}</span>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900">{post.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{post.details}</p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
              <div className="text-slate-500">
                <span className="font-semibold text-slate-800">{post.authorName}</span> ·{' '}
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="h-3 w-3" /> {post.neighborhood}
                </span>{' '}
                · {post.neededDuration}
              </div>

              {post.status === 'open' ? (
                <button
                  type="button"
                  onClick={() => onFulfillNeed(post.id)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                >
                  <HandHeart className="h-3.5 w-3.5" />
                  {t.iCanLend}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  By {post.fulfilledBy}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="hc-card w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{t.postNeed}</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3 text-sm">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">What do you need? *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Need a step ladder for 2 hours"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Duration</label>
                  <select
                    value={neededDuration}
                    onChange={(e) => setNeededDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    <option>2 Hours</option>
                    <option>4 Hours</option>
                    <option>1 Day</option>
                    <option>3 Days</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Urgency</label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as 'urgent' | 'normal')}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Details *</label>
                <textarea
                  rows={2}
                  required
                  minLength={5}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Why you need it & pickup flexibility..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700"
                >
                  Post Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
