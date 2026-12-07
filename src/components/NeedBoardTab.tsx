import React, { useState } from 'react';
import { CheckCircle2, HandHeart, ImagePlus, MapPin, Pencil, Plus, X } from 'lucide-react';
import { INITIAL_NEEDS } from '../data/demoData';
import { translations } from '../i18n';
import type { Language, NeedPost, UserProfile } from '../types';

interface NeedBoardTabProps {
  needs: NeedPost[];
  user: UserProfile;
  isAuthenticated: boolean;
  lang: Language;
  onAddNeed: (post: NeedPost) => void;
  onUpdateNeed?: (post: NeedPost) => void;
  onFulfillNeed: (needId: string) => void;
}

export const NeedBoardTab: React.FC<NeedBoardTabProps> = ({
  needs,
  user,
  isAuthenticated,
  lang,
  onAddNeed,
  onUpdateNeed,
  onFulfillNeed,
}) => {
  const t = translations[lang];
  const [showModal, setShowModal] = useState(false);
  const [editingNeed, setEditingNeed] = useState<NeedPost | null>(null);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [neededDuration, setNeededDuration] = useState('4 Hours');
  const [urgency, setUrgency] = useState<'urgent' | 'normal'>('normal');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / img.width, maxDim / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImageUrl(canvas.toDataURL('image/jpeg', 0.65));
        } else if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const openCreateModal = () => {
    setEditingNeed(null);
    setTitle('');
    setDetails('');
    setNeededDuration('4 Hours');
    setUrgency('normal');
    setImageUrl(undefined);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (post: NeedPost) => {
    setEditingNeed(post);
    setTitle(post.title);
    setDetails(post.details);
    setNeededDuration(post.neededDuration);
    setUrgency(post.urgency);
    setImageUrl(post.imageUrl);
    setError('');
    setShowModal(true);
  };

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
    if (editingNeed && onUpdateNeed) {
      onUpdateNeed({
        ...editingNeed,
        title: title.trim(),
        details: details.trim(),
        neededDuration,
        urgency,
        imageUrl,
      });
    } else {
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
        imageUrl,
        createdAt: 'Just now',
      });
    }
    setShowModal(false);
    setEditingNeed(null);
    setTitle('');
    setDetails('');
    setImageUrl(undefined);
  };

  const visibleNeeds = needs.filter(
    (post) =>
      post.status === 'open' ||
      (isAuthenticated &&
        (post.authorId === user.id || post.fulfilledBy === user.name))
  );

  const formatBnTime = (val: string) => {
    if (lang !== 'bn') return val;
    const map: Record<string, string> = {
      'Just now': 'এইমাত্র',
      '2 hours ago': '২ ঘণ্টা আগে',
      '5 hours ago': '৫ ঘণ্টা আগে',
      Yesterday: 'গতকাল',
      '2 Days': '২ দিন',
      '1 Day': '১ দিন',
      '3 Days': '৩ দিন',
      '2 Hours': '২ ঘণ্টা',
      '3 Hours': '৩ ঘণ্টা',
      '4 Hours': '৪ ঘণ্টা',
    };
    return map[val] ?? val;
  };

  return (
    <div className="space-y-5">
      <div className="hc-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-5 py-4 text-white shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {lang === 'bn'
              ? `সক্রিয় অনুরোধ: ${needs.filter((n) => n.status === 'open').length}টি`
              : `${needs.filter((n) => n.status === 'open').length} Open Requests`}
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold">
            {lang === 'bn' ? 'কমিউনিটি "প্রয়োজন" বোর্ড' : 'Community "Need Something?" Board'}
          </h2>
          <p className="mt-0.5 text-xs text-emerald-50">
            {lang === 'bn'
              ? 'জরুরি কোনো জিনিস দরকার? পোস্ট করুন, প্রতিবেশীরা সাহায্য করবেন।'
              : 'Ask your verified neighborhood circle before buying something you only need once.'}
          </p>
        </div>
        {isAuthenticated && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-xs hover:bg-emerald-50"
          >
            <Plus className="h-4 w-4" />
            {t.postNeed}
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {visibleNeeds.map((post) => {
          const demoSeed = INITIAL_NEEDS.find((n) => n.id === post.id);
          const displayTitle =
            lang === 'bn' ? post.titleBn || demoSeed?.titleBn || post.title : post.title;
          const displayDetails =
            lang === 'bn' ? post.detailsBn || demoSeed?.detailsBn || post.details : post.details;

          return (
            <div
              key={post.id}
              id={`need-card-${post.id}`}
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
                    {post.status === 'fulfilled'
                      ? t.fulfilled
                      : post.urgency === 'urgent'
                        ? lang === 'bn'
                          ? 'জরুরি'
                          : 'urgent'
                        : lang === 'bn'
                          ? 'সাধারণ'
                          : 'normal'}
                  </span>
                  <span className="text-xs text-slate-400">{formatBnTime(post.createdAt)}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">{displayTitle}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{displayDetails}</p>
                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt={displayTitle}
                    className="mt-3 h-40 w-full rounded-xl border border-slate-200 object-cover"
                  />
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500">
                  <span className="font-semibold text-slate-800">{post.authorName}</span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    <MapPin className="h-3 w-3 text-emerald-600" />
                    {post.neighborhood}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {formatBnTime(post.neededDuration)}
                  </span>
                </div>

                {post.status === 'open' ? (
                  isAuthenticated && post.authorId === user.id ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex shrink-0 items-center rounded-xl bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700">
                        {lang === 'bn' ? 'আপনার পোস্ট' : 'Your Post'}
                      </span>
                      {onUpdateNeed && (
                        <button
                          type="button"
                          onClick={() => openEditModal(post)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          {lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onFulfillNeed(post.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      <HandHeart className="h-3.5 w-3.5" />
                      {t.iCanLend}
                    </button>
                  )
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    {lang === 'bn' ? 'সমাধান সম্পন্ন' : 'Fulfilled by Neighbor'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="hc-card w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingNeed
                  ? lang === 'bn'
                    ? 'প্রয়োজন সম্পাদনা করুন'
                    : 'Edit Need'
                  : t.postNeed}
              </h3>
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
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'আপনার কী প্রয়োজন? *' : 'What do you need? *'}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'যেমন: ২ ঘণ্টার জন্য একটি ল্যাডার দরকার'
                      : 'e.g., Need a step ladder for 2 hours'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === 'bn' ? 'সময়সীমা' : 'Duration'}
                  </label>
                  <select
                    value={neededDuration}
                    onChange={(e) => setNeededDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    <option value="2 Hours">{lang === 'bn' ? '২ ঘণ্টা' : '2 Hours'}</option>
                    <option value="4 Hours">{lang === 'bn' ? '৪ ঘণ্টা' : '4 Hours'}</option>
                    <option value="1 Day">{lang === 'bn' ? '১ দিন' : '1 Day'}</option>
                    <option value="3 Days">{lang === 'bn' ? '৩ দিন' : '3 Days'}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === 'bn' ? 'জরুরি ধরন' : 'Urgency'}
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as 'urgent' | 'normal')}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    <option value="normal">{lang === 'bn' ? 'সাধারণ' : 'Normal'}</option>
                    <option value="urgent">{lang === 'bn' ? 'জরুরি' : 'Urgent'}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'বিস্তারিত *' : 'Details *'}
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={5}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'কেন প্রয়োজন এবং কখন নিতে পারবেন...'
                      : 'Why you need it & pickup flexibility...'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'ছবি যুক্ত করুন (ঐচ্ছিক)' : 'Attach Photo (Optional)'}
                </label>
                {imageUrl ? (
                  <div className="relative overflow-hidden rounded-xl border border-slate-200">
                    <img
                      src={imageUrl}
                      alt="Need preview"
                      className="h-32 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl(undefined)}
                      className="absolute top-2 right-2 rounded-full bg-slate-900/75 p-1 text-white hover:bg-slate-900"
                      aria-label={lang === 'bn' ? 'ছবি সরান' : 'Remove photo'}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-600 hover:border-emerald-400 hover:bg-emerald-50/40">
                    <ImagePlus className="h-4 w-4 text-emerald-600" />
                    <span>
                      {lang === 'bn'
                        ? 'রেফারেন্স ছবি আপলোড করুন (JPG/PNG)'
                        : 'Upload reference photo (JPG/PNG)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-slate-700"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700"
                >
                  {editingNeed
                    ? lang === 'bn'
                      ? 'আপডেট করুন'
                      : 'Save Changes'
                    : lang === 'bn'
                      ? 'পোস্ট করুন'
                      : 'Post Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
