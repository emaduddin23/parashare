import React, { useState } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Leaf,
  MapPin,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
  Wrench,
  X,
} from 'lucide-react';
import { formatBdE164, sendFirebasePhoneOtp } from '../firebase';
import { findNotionUserByPhone } from '../utils/notionSync';
import { AreaAutocomplete } from './AreaAutocomplete';
import type { Language, UserProfile } from '../types';

interface LandingAuthViewProps {
  users: UserProfile[];
  lang: Language;
  highContrast: boolean;
  isModal?: boolean;
  onClose?: () => void;
  onToggleLang: () => void;
  onToggleHighContrast: () => void;
  onLoginUser: (userId: string) => void;
  onRegisterUser: (newUser: UserProfile, autoLogin?: boolean) => void;
}

type AuthMode = 'signin' | 'register';

export const LandingAuthView: React.FC<LandingAuthViewProps> = ({
  users,
  lang,
  highContrast,
  isModal = false,
  onClose,
  onToggleLang,
  onToggleHighContrast,
  onLoginUser,
  onRegisterUser,
}) => {
  const [authMode, setAuthMode] = useState<AuthMode>('signin');

  // Sign In state
  const [loginPhone, setLoginPhone] = useState('+880 1711-000111');
  const [loginPassword, setLoginPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [loginChecking, setLoginChecking] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regArea, setRegArea] = useState('Dhanmondi 27');
  const [regCoords, setRegCoords] = useState<{ lat: number; lon: number }>({
    lat: 23.7511,
    lon: 90.3736,
  });
  const [regFlat, setRegFlat] = useState('');
  const [regNid, setRegNid] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regInviteCode, setRegInviteCode] = useState('PARA-D27');
  const [regOtpSent, setRegOtpSent] = useState<string | null>(null);
  const [regConfirmation, setRegConfirmation] = useState<ConfirmationResult | null>(null);
  const [regOtpInput, setRegOtpInput] = useState('');
  const [regSending, setRegSending] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccessUser, setRegSuccessUser] = useState<UserProfile | null>(null);

  const normalizePhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('880')) return digits.slice(3);
    if (digits.startsWith('0')) return digits.slice(1);
    return digits;
  };

  const generateSmsOtp = () => String(Math.floor(100000 + Math.random() * 900000));

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhone.trim() || !loginPassword.trim()) {
      setLoginError(
        lang === 'bn'
          ? 'ফোন নম্বর এবং পাসওয়ার্ড—দুটোই পূরণ করা বাধ্যতামূলক।'
          : 'Both phone number and password are required.'
      );
      return;
    }
    if (loginPassword.length < 4) {
      setLoginError(
        lang === 'bn'
          ? 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।'
          : 'Password must be at least 4 characters.'
      );
      return;
    }

    const cleaned = loginPhone.trim().toLowerCase();
    const normInput = normalizePhone(cleaned);

    const foundLocal = users.find((u) => {
      const normUserPhone = normalizePhone(u.phone);
      const phoneMatches = normInput.length >= 6 && normUserPhone === normInput;
      const nameMatches =
        cleaned.length >= 2 &&
        (u.name.toLowerCase().includes(cleaned) || u.nameBn.toLowerCase().includes(cleaned));
      return phoneMatches || nameMatches;
    });

    if (foundLocal) {
      if (foundLocal.password && foundLocal.password !== loginPassword) {
        setLoginError(
          lang === 'bn'
            ? 'পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Incorrect password. Please try again.'
        );
        return;
      }
      setLoginError('');
      onLoginUser(foundLocal.id);
      return;
    }

    // Verify phone number against Notion database
    setLoginChecking(true);
    const notionUser = await findNotionUserByPhone(loginPhone);
    setLoginChecking(false);

    if (notionUser) {
      setLoginError('');
      onRegisterUser(notionUser);
      return;
    }

    setLoginError(
      lang === 'bn'
        ? 'Notion ডাটাবেজে এই ফোন নম্বরটি পাওয়া যায়নি। আগে রেজিস্টার করুন।'
        : 'Phone number not found in Notion database. Please register first.'
    );
  };

  const handleSendRegOtp = async () => {
    if (normalizePhone(regPhone).length < 8) {
      setRegError(
        lang === 'bn'
          ? 'OTP পাঠাতে সঠিক মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।'
          : 'Enter a valid phone number to receive OTP.'
      );
      return;
    }
    setRegError('');
    setRegSending(true);
    setRegOtpInput('');
    try {
      const confirmation = await sendFirebasePhoneOtp(regPhone);
      setRegConfirmation(confirmation);
      setRegOtpSent('FIREBASE_SMS');
    } catch {
      setRegConfirmation(null);
      setRegOtpSent(generateSmsOtp());
    } finally {
      setRegSending(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const nidDigits = regNid.replace(/\D/g, '');
    const isValidNid = /^(?:\d{10}|\d{13}|\d{17})$/.test(nidDigits);

    if (
      !regName.trim() ||
      !regPhone.trim() ||
      !regArea.trim() ||
      !regFlat.trim() ||
      !regPassword.trim()
    ) {
      setRegError(
        lang === 'bn'
          ? 'সবগুলো (*) চিহ্নিত ফিল্ড পূরণ করা বাধ্যতামূলক।'
          : 'All (*) fields are required.'
      );
      return;
    }
    if (regPassword.length < 4) {
      setRegError(
        lang === 'bn'
          ? 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।'
          : 'Password must be at least 4 characters.'
      );
      return;
    }
    if (!isValidNid) {
      setRegError(
        lang === 'bn'
          ? 'সঠিক পূর্ণ NID নম্বর দিন (১০, ১৩, অথবা ১৭ ডিজিট)।'
          : 'Please enter a valid full Bangladesh NID number (10, 13, or 17 digits).'
      );
      return;
    }
    if (!regOtpSent) {
      setRegError(
        lang === 'bn'
          ? 'আগে ফোনে OTP পাঠান এবং ৬-ডিজিট OTP কোড দিয়ে যাচাই করুন।'
          : 'Please send and verify the 6-digit Phone OTP first.'
      );
      return;
    }

    if (regConfirmation) {
      try {
        setRegSending(true);
        await regConfirmation.confirm(regOtpInput.trim());
      } catch {
        setRegError(
          lang === 'bn' ? 'ফোনে পাঠানো OTP কোডটি সঠিক নয়।' : 'Invalid Firebase OTP code.'
        );
        setRegSending(false);
        return;
      } finally {
        setRegSending(false);
      }
    } else if (regOtpInput.trim() !== regOtpSent) {
      setRegError(
        lang === 'bn'
          ? 'সঠিক ৬-ডিজিট OTP কোড দিয়ে যাচাই করুন।'
          : 'Please enter the exact 6-digit OTP code.'
      );
      return;
    }
    setRegError('');

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: regName.trim(),
      nameBn: regName.trim(),
      neighborhood: regArea,
      lat: regCoords.lat,
      lon: regCoords.lon,
      flatAddress: regFlat.trim(),
      phone: regPhone.trim(),
      password: regPassword,
      phoneVerified: true,
      phoneChangeCount: 0,
      nidNumber: nidDigits,
      inviteCode: regInviteCode.trim() || undefined,
      nidVerified: isValidNid,
      vouchedByCount: regInviteCode.trim() ? 1 : 0,
      trustScore: 70,
      tier: 1,
      onTimeReturns: 0,
      totalBorrows: 0,
      itemsShared: 0,
      maxBorrowValueBdt: 1500,
      isBlacklisted: false,
      avatarColor: 'bg-sky-600',
    };

    onRegisterUser(newUser, false);
    setRegSuccessUser(newUser);
  };

  const authCard = (
    <div className="hc-card rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
      {isModal && onClose && (
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {lang === 'bn' ? 'সাইন ইন বা রেজিস্টার করুন' : 'Sign In or Register'}
            </h2>
            <p className="text-[11px] text-slate-500">
              {lang === 'bn'
                ? 'ধার নিতে, পোস্ট করতে বা বুকিং করতে লগইন প্রয়োজন'
                : 'Login is required to borrow, post items, or book repairs'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close auth modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
            {/* Auth Mode Tabs */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`rounded-lg py-2 transition ${
                  authMode === 'signin'
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'bn' ? 'সাইন ইন' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`rounded-lg py-2 transition ${
                  authMode === 'register'
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'bn' ? 'রেজিস্টার' : 'Register'}
              </button>
            </div>

            {/* MODE 1: Sign In */}
            {authMode === 'signin' && (
              <form noValidate onSubmit={handleSignIn} className="mt-5 space-y-3.5 text-sm">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === 'bn' ? 'ফোন নম্বর (বা নাম)' : 'Phone Number (or Name)'}
                  </label>
                  <input
                    type="text"
                    required
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    placeholder="+880 1711-000111"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 py-2 pl-3 pr-10 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && <p className="text-xs font-semibold text-rose-600">{loginError}</p>}

                <button
                  type="submit"
                  disabled={loginChecking}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  {loginChecking
                    ? lang === 'bn'
                      ? 'Notion-এ যাচাই হচ্ছে...'
                      : 'Verifying in Notion...'
                    : lang === 'bn'
                      ? 'সাইন ইন করুন'
                      : 'Sign In to Neighborhood'}
                </button>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600">
                  <p className="mb-1.5 font-semibold text-slate-700">
                    {lang === 'bn'
                      ? 'টেস্ট করার জন্য ডামি ইউজার (ক্লিক করে ইনপুট বসান):'
                      : 'Dummy Users for Testing (click to fill):'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginPhone('+880 1711-000111');
                        setLoginPassword('demo1234');
                        setLoginError('');
                      }}
                      className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      {lang === 'bn' ? 'নুসরাত (+880 1711-000111)' : 'Nusrat (+880 1711-000111)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginPhone('+880 1819-000222');
                        setLoginPassword('demo1234');
                        setLoginError('');
                      }}
                      className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      {lang === 'bn' ? 'তানভীর (+880 1819-000222)' : 'Tanvir (+880 1819-000222)'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* MODE 3: Neighbor Registration (Anti-Theft Onboarding) */}
            {authMode === 'register' && regSuccessUser && (
              <div className="mt-4 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-emerald-950">
                    {lang === 'bn'
                      ? 'অ্যাকাউন্ট রেজিস্ট্রেশন সম্পন্ন হয়েছে!'
                      : 'Account Registration Complete!'}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800">
                    {lang === 'bn'
                      ? `${regSuccessUser.name} (${regSuccessUser.phone}) — আপনার অ্যাকাউন্ট তৈরি হয়েছে।`
                      : `${regSuccessUser.name} (${regSuccessUser.phone}) — your account is ready.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoginPhone(regSuccessUser.phone);
                    setLoginPassword('');
                    setLoginError('');
                    setRegSuccessUser(null);
                    setAuthMode('signin');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                >
                  <KeyRound className="h-4 w-4" />
                  {lang === 'bn' ? 'এখনই লগইন করুন' : 'Click to Login Now'}
                </button>
              </div>
            )}

            {authMode === 'register' && !regSuccessUser && (
              <form noValidate onSubmit={handleRegister} className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5">
                  <span className="text-[11px] font-medium text-emerald-800">
                    {lang === 'bn' ? 'দ্রুত টেস্ট করতে চান?' : 'Want to test quickly?'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setRegName('Rafiqul Islam');
                      setRegPhone('+880 1712-345678');
                      setRegArea('Dhanmondi 27');
                      setRegCoords({ lat: 23.7511, lon: 90.3736 });
                      setRegFlat('House 22, Flat 5A');
                      setRegNid('1995261458291');
                      setRegInviteCode('PARA-D27');
                      setRegPassword('demo1234');
                      setRegError('');
                    }}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                  >
                    {lang === 'bn' ? 'ডামি তথ্য বসান' : 'Fill Dummy Data'}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      {lang === 'bn' ? 'পূর্ণ নাম *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={lang === 'bn' ? 'যেমন: সায়মা রহমান' : 'e.g., Saima Rahman'}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      {lang === 'bn' ? 'ফোন নম্বর *' : 'Phone *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+880 17..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      {lang === 'bn' ? 'এলাকা *' : 'Area *'}
                    </label>
                    <AreaAutocomplete
                      value={regArea}
                      placeholder={lang === 'bn' ? 'যেকোনো এলাকা খুঁজুন...' : 'Search any area...'}
                      onSelect={(loc) => {
                        setRegArea(loc.name);
                        setRegCoords({ lat: loc.lat, lon: loc.lon });
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-700">
                      {lang === 'bn' ? 'পূর্ণ NID নম্বর (১০/১৩/১৭ ডিজিট) *' : 'Full NID Number (10/13/17 digits) *'}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={10}
                      maxLength={17}
                      value={regNid}
                      onChange={(e) => setRegNid(e.target.value.replace(/\D/g, ''))}
                      placeholder={lang === 'bn' ? '১০, ১৩ বা ১৭ ডিজিটের NID' : '10, 13 or 17 digit NID'}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                    />
                    {regNid.length > 0 && (
                      <p
                        className={`mt-1 text-[11px] font-semibold ${
                          /^(?:\d{10}|\d{13}|\d{17})$/.test(regNid)
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {/^(?:\d{10}|\d{13}|\d{17})$/.test(regNid)
                          ? lang === 'bn'
                            ? `✓ সঠিক NID নম্বর (${regNid.length} ডিজিট)`
                            : `✓ Valid NID (${regNid.length} digits)`
                          : lang === 'bn'
                            ? `এখন ${regNid.length} ডিজিট (১০, ১৩ বা ১৭ ডিজিট দিন)`
                            : `${regNid.length} digits (needs 10, 13, or 17)`}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === 'bn' ? 'বাড়ি ও ফ্ল্যাটের ঠিকানা *' : 'House & Flat Address *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={regFlat}
                    onChange={(e) => setRegFlat(e.target.value)}
                    placeholder={lang === 'bn' ? 'যেমন: বাড়ি ১৮, ফ্ল্যাট ৩সি' : 'e.g., House 18, Flat 3C'}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === 'bn'
                      ? 'প্রতিবেশী ইনভাইট কোড (ঐচ্ছিক — কাউকে না চিনলে খালি রাখুন)'
                      : 'Neighbor Invite Code (Optional — leave blank if new)'}
                  </label>
                  <input
                    type="text"
                    value={regInviteCode}
                    onChange={(e) => setRegInviteCode(e.target.value)}
                    placeholder="PARA-D27"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {lang === 'bn' ? 'পাসওয়ার্ড * (কমপক্ষে ৪ অক্ষর)' : 'Password * (min 4 characters)'}
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={lang === 'bn' ? 'কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড' : 'At least 4 characters'}
                      className="w-full rounded-xl border border-slate-300 py-2 pl-3 pr-10 text-sm focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Phone OTP Verification for Registration */}
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-700">
                      {lang === 'bn' ? 'ফোন OTP ভেরিফিকেশন *' : 'Phone OTP Verification *'}
                    </span>
                    <button
                      type="button"
                      disabled={regSending}
                      onClick={handleSendRegOtp}
                      className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {regSending
                        ? lang === 'bn'
                          ? 'পাঠানো হচ্ছে...'
                          : 'Sending...'
                        : regOtpSent
                          ? lang === 'bn'
                            ? 'আবার OTP পাঠান'
                            : 'Resend OTP'
                          : lang === 'bn'
                            ? 'ফোনে OTP পাঠান'
                            : 'Send Phone OTP'}
                    </button>
                  </div>

                  {regOtpSent && (
                    <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] text-indigo-900">
                      {regOtpSent === 'FIREBASE_SMS' ? (
                        <span>
                          📱 <strong>Firebase SMS Sent</strong> to {formatBdE164(regPhone)}!
                        </span>
                      ) : (
                        <span>
                          📱 <strong>Demo SMS ({regPhone}):</strong> OTP is{' '}
                          <span className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-indigo-700">
                            {regOtpSent}
                          </span>
                        </span>
                      )}
                    </div>
                  )}

                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={regOtpInput}
                    onChange={(e) => setRegOtpInput(e.target.value)}
                    placeholder={lang === 'bn' ? '৬-ডিজিট OTP লিখুন *' : 'Enter 6-digit OTP *'}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                {regError && <p className="text-xs font-semibold text-rose-600">{regError}</p>}

                <button
                  type="submit"
                  className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <UserPlus className="h-4 w-4" />
                  {lang === 'bn' ? 'ভেরিফাই ও রেজিস্টার করুন' : 'Verify & Join as Tier 1 Neighbor'}
                </button>
              </form>
            )}
            {/* Invisible reCAPTCHA container for Firebase Phone Auth */}
            <div id="recaptcha-container" />
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <div
          className="max-h-[92vh] w-full max-w-md overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {authCard}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${highContrast ? 'dark-mode' : 'bg-slate-50 text-slate-900'}`}>
      <header className="hc-card border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                {lang === 'bn' ? 'পাড়াশেয়ার (ParaShare)' : 'ParaShare'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="hc-surface inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Languages className="h-3.5 w-3.5 text-emerald-600" />
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
            <button
              type="button"
              onClick={onToggleHighContrast}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                highContrast
                  ? 'border-amber-400 bg-slate-800 text-amber-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {highContrast ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {highContrast
                ? lang === 'bn'
                  ? 'লাইট মোড'
                  : 'Light'
                : lang === 'bn'
                  ? 'ডার্ক মোড'
                  : 'Dark'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-12 lg:py-14">
        <section className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            {lang === 'bn'
              ? 'এলাকাভিত্তিক শেয়ারিং, রিপেয়ার ও জিরো-ওয়েস্ট প্ল্যাটফর্ম'
              : 'Hyper-Local Tool Sharing, Repair & Zero-Waste Hub'}
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {lang === 'bn'
              ? 'প্রতিবেশীর কাছ থেকে নিরাপদে ধার নিন, মেরামত করুন, অপচয় কমান।'
              : 'Borrow. Repair. Sustain — With Verified Neighbors.'}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {lang === 'bn'
              ? 'ড্রিল মেশিন, ল্যাডার বা হুইলচেয়ারের মতো জিনিস বছরে ১–২ বারের জন্য না কিনে আশেপাশের ভেরিফায়েড প্রতিবেশীর কাছ থেকে ধার নিন। সাথে থাকছে ৫-স্তরের Anti-Theft সুরক্ষা ও ৪-ডিজিট Handover OTP।'
              : 'Stop buying rarely used tools and appliances. Borrow safely from your neighborhood & nearby areas, book trusted local fixers, and track CO2 & money saved — protected by our 5-layer Anti-Theft & Handover OTP system.'}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
              <MapPin className="h-5 w-5 text-emerald-600" />
              <h2 className="mt-2 text-sm font-bold text-slate-900">
                {lang === 'bn' ? 'এলাকা + আশেপাশে' : 'Area + Nearby'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {lang === 'bn'
                  ? 'নিজের এলাকা ও কাছাকাছি এলাকার জিনিস দূরত্বসহ দেখায়।'
                  : 'Shows your block first, plus nearby areas sorted by km.'}
              </p>
            </div>
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
              <ShieldCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="mt-2 text-sm font-bold text-slate-900">
                {lang === 'bn' ? '৫-স্তরের Anti-Theft' : '5-Layer Anti-Theft'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {lang === 'bn'
                  ? 'NID, টিয়ার লিমিট, ডিপোজিট, OTP ও পার্মানেন্ট ব্ল্যাকলিস্ট।'
                  : 'NID verify, Tier limits, Escrow deposit, OTP & Blacklist.'}
              </p>
            </div>
            <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
              <Wrench className="h-5 w-5 text-amber-600" />
              <h2 className="mt-2 text-sm font-bold text-slate-900">
                {lang === 'bn' ? 'রিপেয়ার ও ইমপ্যাক্ট' : 'Repair & Impact'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {lang === 'bn'
                  ? 'লোকাল মিস্ত্রি বুকিং ও লাইভ টাকা/CO2 সাশ্রয় হিসাব।'
                  : 'Verified local fixers & live BDT + CO2 savings tracker.'}
              </p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5">{authCard}</section>
      </main>
    </div>
  );
};
