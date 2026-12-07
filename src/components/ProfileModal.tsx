import React, { useState } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import {
  Award,
  Camera,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { DEMO_USERS } from '../data/demoData';
import { formatBdE164, sendFirebasePhoneOtp } from '../firebase';
import type { BorrowRequest, Language, ShareItem, UserProfile } from '../types';
import { AreaAutocomplete } from './AreaAutocomplete';

interface ProfileModalProps {
  user: UserProfile;
  items: ShareItem[];
  requests: BorrowRequest[];
  lang: Language;
  onClose: () => void;
  onUpdateProfile: (updates: {
    name: string;
    phone: string;
    phoneVerified?: boolean;
    email?: string;
    neighborhood: string;
    flatAddress: string;
    avatarUrl?: string;
  }) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  user,
  items,
  requests,
  lang,
  onClose,
  onUpdateProfile,
}) => {
  const demoFallback = DEMO_USERS.find((d) => d.id === user.id);
  const displayNid = user.nidNumber || demoFallback?.nidNumber;
  const displayInvite = user.inviteCode || demoFallback?.inviteCode;

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email ?? demoFallback?.email ?? '');
  const [neighborhood, setNeighborhood] = useState(user.neighborhood);
  const [flatAddress, setFlatAddress] = useState(user.flatAddress);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user.avatarUrl);
  const [error, setError] = useState('');

  // Phone OTP verification when changing phone number
  const [phoneOtpSent, setPhoneOtpSent] = useState<string | null>(null);
  const [phoneConfirmation, setPhoneConfirmation] = useState<ConfirmationResult | null>(null);
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [phoneSending, setPhoneSending] = useState(false);
  const [newPhoneVerified, setNewPhoneVerified] = useState(false);

  const phoneChangesUsed = user.phoneChangeCount ?? 0;
  const phoneChangesLeft = Math.max(0, 3 - phoneChangesUsed);
  const toBnDigits = (n: number | string) =>
    String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const isPhoneChanged = phone.trim() !== user.phone;

  const myListedCount = items.filter((i) => i.ownerId === user.id).length;
  const myRequestsCount = requests.filter(
    (r) => r.borrowerId === user.id || r.lenderId === user.id
  ).length;

  const handleSendPhoneOtp = async () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 8) {
      setError(
        lang === 'bn' ? 'সঠিক নতুন মোবাইল নম্বর লিখুন।' : 'Please enter a valid new phone number.'
      );
      return;
    }
    setError('');
    setPhoneSending(true);
    setPhoneOtpInput('');
    setNewPhoneVerified(false);
    try {
      const confirmation = await sendFirebasePhoneOtp(phone, 'profile-recaptcha-container');
      setPhoneConfirmation(confirmation);
      setPhoneOtpSent('FIREBASE_SMS');
    } catch {
      setPhoneConfirmation(null);
      setPhoneOtpSent(String(Math.floor(100000 + Math.random() * 900000)));
    } finally {
      setPhoneSending(false);
    }
  };

  const handleVerifyNewPhoneOtp = async () => {
    if (!phoneOtpSent) return;
    if (phoneConfirmation) {
      try {
        setPhoneSending(true);
        await phoneConfirmation.confirm(phoneOtpInput.trim());
        setNewPhoneVerified(true);
        setError('');
      } catch {
        setError(lang === 'bn' ? 'OTP কোডটি সঠিক নয়।' : 'Invalid OTP code.');
      } finally {
        setPhoneSending(false);
      }
    } else if (phoneOtpInput.trim() === phoneOtpSent) {
      setNewPhoneVerified(true);
      setError('');
    } else {
      setError(lang === 'bn' ? 'সঠিক ৬-ডিজিট OTP লিখুন।' : 'Please enter the exact 6-digit OTP.');
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / img.width, maxDim / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setAvatarUrl(canvas.toDataURL('image/jpeg', 0.72));
        } else {
          setAvatarUrl(reader.result as string);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !neighborhood.trim() || !flatAddress.trim()) {
      setError(
        lang === 'bn'
          ? 'নাম, ফোন নম্বর, এলাকা ও ঠিকানা পূরণ করা বাধ্যতামূলক।'
          : 'Name, phone, area, and address are required.'
      );
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(
        lang === 'bn'
          ? 'সঠিক ইমেইল ঠিকানা লিখুন।'
          : 'Please enter a valid email address.'
      );
      return;
    }
    if (isPhoneChanged) {
      if (phoneChangesLeft <= 0) {
        setError(
          lang === 'bn'
            ? 'নিরাপত্তার কারণে ফোন নম্বর সর্বোচ্চ ৩ বার পরিবর্তন করা যায় (সীমা শেষ)।'
            : 'Maximum 3 phone number changes reached.'
        );
        return;
      }
      if (!newPhoneVerified) {
        setError(
          lang === 'bn'
            ? 'নতুন ফোন নম্বর সেভ করতে আগে OTP পাঠিয়ে ভেরিফাই করুন।'
            : 'Please verify your new phone number via OTP before saving.'
        );
        return;
      }
    }

    setError('');
    onUpdateProfile({
      name: name.trim(),
      phone: phone.trim(),
      phoneVerified: isPhoneChanged ? true : user.phoneVerified ?? true,
      email: email.trim() || undefined,
      neighborhood: neighborhood.trim(),
      flatAddress: flatAddress.trim(),
      avatarUrl,
    });
    setEditing(false);
    setPhoneOtpSent(null);
    setNewPhoneVerified(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="hc-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            { (editing ? avatarUrl : user.avatarUrl) ? (
              <img
                src={editing ? avatarUrl : user.avatarUrl}
                alt={user.name}
                className="h-12 w-12 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-extrabold text-white ${user.avatarColor}`}
              >
                {user.name[0]}
              </span>
            )}
            <div>
              <h2 id="profile-modal-title" className="text-lg font-extrabold text-slate-900">
                {lang === 'bn' ? user.nameBn : user.name}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                  {lang === 'bn' ? `টিয়ার ${user.tier}` : `Tier ${user.tier}`}
                </span>
                {user.isAdmin && (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-bold text-indigo-800">
                    {lang === 'bn' ? 'কমিউনিটি অ্যাডমিন' : 'Community Admin'}
                  </span>
                )}
                {user.isBlacklisted ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-700">
                    <ShieldAlert className="h-3 w-3" />
                    {lang === 'bn' ? 'ব্ল্যাকলিস্টেড' : 'Blacklisted'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-bold text-teal-700">
                    <CheckCircle2 className="h-3 w-3" />
                    {lang === 'bn' ? 'সক্রিয় প্রতিবেশী' : 'Active Neighbor'}
                  </span>
                )}
              </div>
            </div>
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

        {editing ? (
          <form noValidate onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
            {/* Profile Picture Upload */}
            <div className="hc-surface flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-2.5">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile preview"
                    className="h-10 w-10 rounded-xl object-cover"
                  />
                ) : (
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white ${user.avatarColor}`}
                  >
                    {user.name[0]}
                  </span>
                )}
                <div>
                  <p className="font-bold text-slate-800">
                    {lang === 'bn' ? 'প্রোফাইল ছবি (ঐচ্ছিক)' : 'Profile Photo (Optional)'}
                  </p>
                  <p className="text-[10px] text-slate-500">JPG, PNG, WEBP</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700">
                  <Camera className="h-3.5 w-3.5" />
                  {lang === 'bn' ? 'ছবি দিন' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl(undefined)}
                    title={lang === 'bn' ? 'মুছুন' : 'Remove'}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Read-only Locked NID & Invite Code */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1 font-semibold text-slate-700">
                  <Lock className="h-3 w-3 text-slate-400" />
                  {lang === 'bn' ? 'NID নম্বর (অপরিবর্তনযোগ্য)' : 'NID Number (Locked)'}
                </label>
                <input
                  type="text"
                  disabled
                  value={displayNid || 'Verified'}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 font-semibold text-slate-700">
                  <Lock className="h-3 w-3 text-slate-400" />
                  {lang === 'bn' ? 'ইনভাইট কোড / টিয়ার' : 'Invite Code / Tier'}
                </label>
                <input
                  type="text"
                  disabled
                  value={`${displayInvite || 'N/A'} · Tier ${user.tier} (${user.trustScore}/100)`}
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'পূর্ণ নাম *' : 'Full Name *'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="font-semibold text-slate-700">
                  {lang === 'bn' ? 'ফোন নম্বর *' : 'Phone Number *'}
                </label>
                <span className="text-[11px] font-semibold text-slate-500">
                  {lang === 'bn'
                    ? `পরিবর্তন বাকি: ${toBnDigits(phoneChangesLeft)}/৩ বার`
                    : `Changes left: ${phoneChangesLeft}/3`}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={phoneChangesLeft <= 0}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setPhoneOtpSent(null);
                    setNewPhoneVerified(false);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-100"
                />
                {isPhoneChanged && phoneChangesLeft > 0 && !newPhoneVerified && (
                  <button
                    type="button"
                    disabled={phoneSending}
                    onClick={handleSendPhoneOtp}
                    className="shrink-0 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {phoneSending
                      ? lang === 'bn'
                        ? 'পাঠানো হচ্ছে...'
                        : 'Sending...'
                      : lang === 'bn'
                        ? 'OTP পাঠান'
                        : 'Send OTP'}
                  </button>
                )}
              </div>

              {phoneChangesLeft <= 0 && (
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                  <Lock className="h-3 w-3" />
                  {lang === 'bn'
                    ? 'সর্বোচ্চ ৩ বার পরিবর্তনের সীমা শেষ — নম্বর লক করা হয়েছে।'
                    : 'Phone locked after 3 changes.'}
                </p>
              )}

              {isPhoneChanged && phoneOtpSent && !newPhoneVerified && (
                <div className="mt-2 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50 p-2.5">
                  <p className="text-[11px] text-indigo-900">
                    {phoneOtpSent === 'FIREBASE_SMS'
                      ? `📱 Firebase SMS sent to ${formatBdE164(phone)}`
                      : `📱 Demo SMS (${phone}): OTP is ${phoneOtpSent}`}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={phoneOtpInput}
                      onChange={(e) => setPhoneOtpInput(e.target.value)}
                      placeholder={lang === 'bn' ? '৬-ডিজিট OTP' : '6-digit OTP'}
                      className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyNewPhoneOtp}
                      className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      {lang === 'bn' ? 'যাচাই করুন' : 'Verify'}
                    </button>
                  </div>
                </div>
              )}

              {isPhoneChanged && newPhoneVerified && (
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {lang === 'bn' ? 'নতুন নম্বর OTP ভেরিফায়েড ✓' : 'New number OTP verified ✓'}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.com"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'এলাকা *' : 'Area *'}
              </label>
              <AreaAutocomplete
                value={neighborhood}
                onSelect={(loc) => setNeighborhood(loc.name)}
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                {lang === 'bn' ? 'বাড়ি ও ফ্ল্যাটের ঠিকানা *' : 'Flat Address *'}
              </label>
              <input
                type="text"
                value={flatAddress}
                onChange={(e) => setFlatAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {error && <p className="font-semibold text-rose-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setError('');
                  setPhone(user.phone);
                  setPhoneOtpSent(null);
                  setNewPhoneVerified(false);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700"
              >
                {lang === 'bn' ? 'সেভ করুন' : 'Save Profile'}
              </button>
            </div>
            <div id="profile-recaptcha-container" />
          </form>
        ) : (
          <>
            {/* Contact & Address */}
            <div className="hc-surface mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span>
                  <strong>{user.neighborhood}</strong> — {user.flatAddress}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-slate-700">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-emerald-600" />
                  <span>{user.phone}</span>
                  {(user.phoneVerified ?? true) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      {lang === 'bn' ? 'ফোন ভেরিফায়েড' : 'Phone Verified'}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  {lang === 'bn'
                    ? `নম্বর পরিবর্তন বাকি: ${toBnDigits(phoneChangesLeft)}/৩`
                    : `Changes left: ${phoneChangesLeft}/3`}
                </span>
              </div>
              {user.email && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="h-4 w-4 text-emerald-600" />
                  <span>{user.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-700">
                <UserCheck className="h-4 w-4 text-indigo-600" />
                <span>
                  {user.nidVerified
                    ? lang === 'bn'
                      ? 'NID ও ঠিকানা ভেরিফায়েড'
                      : 'NID & Address Verified'
                    : lang === 'bn'
                      ? 'NID ভেরিফিকেশন বাকি'
                      : 'NID Verification Pending'}
                  {displayNid ? ` · NID: ${displayNid}` : ''}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                <span>
                  {lang === 'bn'
                    ? `গ্যারান্টি দিয়েছেন ${user.vouchedByCount} জন প্রতিবেশী`
                    : `Vouched by ${user.vouchedByCount} neighbors`}
                </span>
                {displayInvite && (
                  <span className="rounded bg-white px-2 py-0.5 font-mono font-semibold text-slate-700">
                    {lang === 'bn' ? 'ইনভাইট কোড:' : 'Invite:'} {displayInvite}
                  </span>
                )}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="hc-surface rounded-xl border border-slate-200 bg-white p-3 text-center">
                <Award className="mx-auto h-4 w-4 text-emerald-600" />
                <p className="mt-1 text-[11px] text-slate-500">
                  {lang === 'bn' ? 'ট্রাস্ট স্কোর' : 'Trust Score'}
                </p>
                <p className="text-lg font-extrabold text-emerald-700">{user.trustScore}/100</p>
              </div>

              <div className="hc-surface rounded-xl border border-slate-200 bg-white p-3 text-center">
                <ShieldCheck className="mx-auto h-4 w-4 text-indigo-600" />
                <p className="mt-1 text-[11px] text-slate-500">
                  {lang === 'bn' ? 'সর্বোচ্চ সীমা' : 'Borrow Limit'}
                </p>
                <p className="text-lg font-extrabold text-slate-900">
                  ৳{user.maxBorrowValueBdt.toLocaleString()}
                </p>
              </div>

              <div className="hc-surface col-span-2 rounded-xl border border-slate-200 bg-white p-3 text-center sm:col-span-1">
                <Package className="mx-auto h-4 w-4 text-amber-600" />
                <p className="mt-1 text-[11px] text-slate-500">
                  {lang === 'bn' ? 'সময়মতো রিটার্ন' : 'On-Time Returns'}
                </p>
                <p className="text-lg font-extrabold text-slate-900">
                  {user.onTimeReturns}/{user.totalBorrows}
                </p>
              </div>
            </div>

            {/* Activity Summary */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
              <span>
                {lang === 'bn' ? 'আমার লিস্টেড জিনিস:' : 'My Listed Items:'}{' '}
                <strong>{myListedCount}</strong>
              </span>
              <span>
                {lang === 'bn' ? 'সক্রিয়/পূর্বের রিকোয়েস্ট:' : 'My Borrow Activity:'}{' '}
                <strong>{myRequestsCount}</strong>
              </span>
            </div>

            {/* Short Tier 2 & Tier 3 Upgrade Guide */}
            <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-[11px] text-indigo-950">
              <p className="font-bold text-indigo-900">
                {lang === 'bn' ? 'কিভাবে টিয়ার ২ ও ৩ হবেন?' : 'How to unlock Tier 2 & Tier 3?'}
              </p>
              <ul className="mt-1.5 space-y-1 text-indigo-900/90">
                <li>
                  • <strong>{lang === 'bn' ? 'টিয়ার ২ (৳১০,০০০ সীমা):' : 'Tier 2 (৳10,000 limit):'}</strong>{' '}
                  {lang === 'bn'
                    ? 'NID ও ফোন ভেরিফিকেশন + ছোট জিনিস ৩+ বার সময়মতো ফেরত দিন।'
                    : 'Verify NID & phone + complete 3+ on-time returns on smaller items.'}
                </li>
                <li>
                  • <strong>{lang === 'bn' ? 'টিয়ার ৩ (৳৫০,০০০+ ও জামানত ছাড়):' : 'Tier 3 (৳50,000+ & Zero-Deposit):'}</strong>{' '}
                  {lang === 'bn'
                    ? 'সময়মতো ফেরত ও শেয়ারিংয়ের মাধ্যমে ট্রাস্ট স্কোর ৯০+ করুন।'
                    : 'Reach Trust Score 90+ through on-time returns & neighbor vouches.'}
                </li>
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <Pencil className="h-3.5 w-3.5" />
                {lang === 'bn' ? 'প্রোফাইল এডিট করুন' : 'Edit Profile'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
