import React, { useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { AreaAutocomplete } from './AreaAutocomplete';
import type { ItemCategory, Language, PricingMode, ShareItem, TrustTier, UserProfile } from '../types';

interface AddItemModalProps {
  user: UserProfile;
  lang: Language;
  onClose: () => void;
  onAdd: (item: ShareItem) => void;
}

const CATEGORIES: ItemCategory[] = [
  'Tools',
  'Medical',
  'Home & Garden',
  'Electronics',
  'Books & Study',
  'Event Gear',
];

export const AddItemModal: React.FC<AddItemModalProps> = ({ user, lang, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Tools');
  const [description, setDescription] = useState('');
  const [replacementValueBdt, setReplacementValueBdt] = useState(2500);
  const [pricingMode, setPricingMode] = useState<PricingMode>('deposit_only');
  const [depositBdt, setDepositBdt] = useState(500);
  const [feeBdt, setFeeBdt] = useState(50);
  const [maxDurationHours, setMaxDurationHours] = useState(24);
  const [minRequiredTier, setMinRequiredTier] = useState<TrustTier>(2);
  const [zeroDepositForTier3, setZeroDepositForTier3] = useState(true);
  const [itemArea, setItemArea] = useState(user.neighborhood);
  const [itemCoords, setItemCoords] = useState<{ lat?: number; lon?: number }>({
    lat: user.lat ?? 23.7511,
    lon: user.lon ?? 90.3736,
  });
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 640;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImageUrl(canvas.toDataURL('image/jpeg', 0.78));
        } else {
          setImageUrl(reader.result as string);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(lang === 'bn' ? 'জিনিসের নাম লেখা বাধ্যতামূলক।' : 'Item name is required.');
      return;
    }
    if (!itemArea.trim()) {
      setError(lang === 'bn' ? 'এলাকা / লোকেশন নির্বাচন করুন।' : 'Neighborhood / Area is required.');
      return;
    }
    if ((Number(replacementValueBdt) || 0) < 100) {
      setError(
        lang === 'bn'
          ? 'জিনিসের বাজার মূল্য কমপক্ষে ১০০ টাকা হতে হবে।'
          : 'Replacement value must be at least BDT 100.'
      );
      return;
    }
    if (description.trim().length < 5) {
      setError(
        lang === 'bn'
          ? 'জিনিসের বিবরণ কমপক্ষে ৫ অক্ষরে লিখুন।'
          : 'Description must be at least 5 characters.'
      );
      return;
    }
    if (!imageUrl) {
      setError(
        lang === 'bn'
          ? 'জিনিসের একটি ছবি আপলোড করা বাধ্যতামূলক।'
          : 'Please upload an item photo.'
      );
      return;
    }
    setError('');

    const newItem: ShareItem = {
      id: `item-${Date.now()}`,
      title: title.trim(),
      titleBn: title.trim(),
      category,
      description: description.trim() || 'Well-maintained neighborhood item ready to share.',
      ownerId: user.id,
      ownerName: user.name,
      ownerTrustScore: user.trustScore,
      neighborhood: itemArea || user.neighborhood,
      lat: itemCoords.lat,
      lon: itemCoords.lon,
      replacementValueBdt: Number(replacementValueBdt) || 1000,
      pricingMode,
      depositBdt: pricingMode === 'free' ? 0 : Number(depositBdt) || 0,
      feeBdt: pricingMode === 'micro_fee' ? Number(feeBdt) || 0 : 0,
      feeUnit: maxDurationHours <= 24 ? 'hour' : 'day',
      maxDurationHours: Number(maxDurationHours) || 24,
      zeroDepositForTier3,
      minRequiredTier,
      co2SavedKg: Math.max(3, Math.round((Number(replacementValueBdt) / 500) * 10) / 10),
      status: 'available',
      conditionNotes: 'Checked and ready for handover.',
      timesShared: 0,
      imageUrl,
    };

    onAdd(newItem);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-item-title"
    >
      <div className="hc-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 id="add-item-title" className="text-lg font-bold text-slate-900">
            {lang === 'bn' ? 'শেয়ারের জন্য নতুন জিনিস যোগ করুন' : 'List an Item for Your Neighborhood'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              {lang === 'bn' ? 'জিনিসের নাম *' : 'Item Name *'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: ড্রিল মেশিন / স্টিম আয়রন'
                  : 'e.g., Cordless Screwdriver / Steam Iron'
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              {lang === 'bn' ? 'এলাকা / লোকেশন *' : 'Neighborhood / Area *'}
            </label>
            <AreaAutocomplete
              value={itemArea}
              onSelect={(loc) => {
                setItemArea(loc.name);
                setItemCoords({ lat: loc.lat, lon: loc.lon });
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'বাজার মূল্য (টাকা) *' : 'Replacement Value (BDT) *'}
              </label>
              <input
                type="number"
                required
                min={100}
                value={replacementValueBdt}
                onChange={(e) => setReplacementValueBdt(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              {lang === 'bn' ? 'শেয়ারিং মোড' : 'Sharing Mode'}
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {(
                [
                  ['free', lang === 'bn' ? 'সম্পূর্ণ ফ্রি' : 'Free Share'],
                  ['deposit_only', lang === 'bn' ? 'ফ্রি + জামানত' : 'Free + Deposit'],
                  ['micro_fee', lang === 'bn' ? 'স্বল্প ভাড়া' : 'Micro-Fee'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPricingMode(mode)}
                  className={`rounded-xl border px-2 py-2 font-semibold ${
                    pricingMode === mode
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {pricingMode !== 'free' && (
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'ফেরতযোগ্য জামানত (টাকা)' : 'Refundable Deposit (BDT)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={depositBdt}
                  onChange={(e) => setDepositBdt(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
            )}
            {pricingMode === 'micro_fee' && (
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  {lang === 'bn' ? 'স্বল্প ভাড়া (টাকা)' : 'Micro-Fee (BDT)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={feeBdt}
                  onChange={(e) => setFeeBdt(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'সর্বোচ্চ সময়সীমা' : 'Max Duration'}
              </label>
              <select
                value={maxDurationHours}
                onChange={(e) => setMaxDurationHours(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              >
                <option value={8}>{lang === 'bn' ? '৮ ঘণ্টা' : '8 Hours'}</option>
                <option value={24}>{lang === 'bn' ? '২৪ ঘণ্টা (১ দিন)' : '24 Hours (1 Day)'}</option>
                <option value={72}>{lang === 'bn' ? '৩ দিন' : '3 Days'}</option>
                <option value={168}>{lang === 'bn' ? '৭ দিন' : '7 Days'}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'ন্যূনতম Anti-Theft টিয়ার' : 'Anti-Theft Min Tier'}
              </label>
              <select
                value={minRequiredTier}
                onChange={(e) => setMinRequiredTier(Number(e.target.value) as TrustTier)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              >
                <option value={1}>{lang === 'bn' ? 'টিয়ার ১ (সব ভেরিফায়েড)' : 'Tier 1 (All Verified)'}</option>
                <option value={2}>{lang === 'bn' ? 'টিয়ার ২ (৩+ রিটার্ন)' : 'Tier 2 (3+ Returns)'}</option>
                <option value={3}>{lang === 'bn' ? 'টিয়ার ৩ (বিশ্বস্ত ৯০+)' : 'Tier 3 (Trusted 90+)'}</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={zeroDepositForTier3}
              onChange={(e) => setZeroDepositForTier3(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600"
            />
            {lang === 'bn'
              ? 'টিয়ার ৩ বিশ্বস্ত প্রতিবেশীদের (স্কোর ৯০+) জন্য জামানত ছাড় দিন'
              : 'Allow Zero-Deposit for Tier 3 Trusted Neighbors (Trust Score 90+)'}
          </label>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              {lang === 'bn' ? 'জিনিসের ছবি আপলোড *' : 'Item Photo *'}
            </label>
            {imageUrl ? (
              <div className="relative overflow-hidden rounded-xl border border-slate-200">
                <img
                  src={imageUrl}
                  alt="Item preview"
                  className="h-36 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl(undefined)}
                  className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {lang === 'bn' ? 'মুছুন' : 'Remove'}
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                <ImagePlus className="h-6 w-6 text-emerald-600" />
                <span className="mt-1 text-xs font-semibold text-slate-700">
                  {lang === 'bn' ? 'ছবি বাছাই করতে ক্লিক করুন' : 'Click to upload item photo'}
                </span>
                <span className="text-[11px] text-slate-400">JPG, PNG, WEBP</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              {lang === 'bn' ? 'বিবরণ *' : 'Description *'}
            </label>
            <textarea
              rows={2}
              required
              minLength={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'জিনিসের অবস্থা, সাথে কী কী থাকছে, পিকআপ নোট...'
                  : 'Condition, accessories included, pickup notes...'
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-medium text-slate-700"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700"
            >
              {lang === 'bn' ? 'জিনিস প্রকাশ করুন' : 'Publish Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
