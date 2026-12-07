import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  ExternalLink,
  HandHeart,
  Lock,
  Package,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import {
  getPushPermission,
  requestMobilePushPermission,
  type PushPermissionState,
} from '../utils/mobileNotify';
import type {
  BorrowRequest,
  Language,
  NeedPost,
  RepairBooking,
  ShareItem,
  UserProfile,
} from '../types';
import type { TabKey } from './Navbar';

interface UserPanelTabProps {
  user: UserProfile;
  items: ShareItem[];
  needs: NeedPost[];
  repairBookings: RepairBooking[];
  requests: BorrowRequest[];
  lang: Language;
  smsAlertsEnabled: boolean;
  onToggleSmsAlerts: () => void;
  onSendTestAlert: () => void;
  onOpenProfile: () => void;
  onGoToTab: (tab: TabKey, focusElementId?: string) => void;
  onApproveRequest: (reqId: string) => void;
  onVerifyHandoverOtp: (
    reqId: string,
    otpInput: string,
    checklist: { working: boolean; noCracks: boolean; accessoriesComplete: boolean }
  ) => boolean;
  onConfirmReturn: (reqId: string) => void;
  onSendReminder: (req: BorrowRequest) => void;
  onReportNonReturn: (reqId: string) => void;
}

type PanelSection = 'incoming' | 'created' | 'trust';

export const UserPanelTab: React.FC<UserPanelTabProps> = ({
  user,
  items,
  needs,
  repairBookings,
  requests,
  lang,
  smsAlertsEnabled,
  onToggleSmsAlerts,
  onSendTestAlert,
  onOpenProfile,
  onGoToTab,
  onApproveRequest,
  onVerifyHandoverOtp,
  onConfirmReturn,
  onSendReminder,
  onReportNonReturn,
}) => {
  const [section, setSection] = useState<PanelSection>('incoming');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpErrors, setOtpErrors] = useState<Record<string, string>>({});
  const [pushStatus, setPushStatus] = useState<PushPermissionState>(() => getPushPermission());

  const myItems = items.filter((i) => i.ownerId === user.id);
  const myNeeds = needs.filter((n) => n.authorId === user.id);
  const myRepairs = repairBookings.filter((b) => b.requesterName === user.name);
  const incomingRequests = requests.filter((r) => r.lenderId === user.id);
  const outgoingRequests = requests.filter((r) => r.borrowerId === user.id);
  const totalCreatedCount =
    myItems.length + myNeeds.length + myRepairs.length + outgoingRequests.length;

  const pendingIncomingCount = incomingRequests.filter(
    (r) => r.status === 'pending' || r.status === 'approved' || r.status === 'overdue'
  ).length;

  const activeOutgoingOtpCount = outgoingRequests.filter((r) => r.status === 'approved').length;
  const fulfilledMyNeeds = myNeeds.filter((n) => n.status === 'fulfilled');
  const notificationCount =
    pendingIncomingCount + activeOutgoingOtpCount + fulfilledMyNeeds.length;

  return (
    <div className="space-y-6">
      {/* User Panel Hero Banner */}
      <section className="hc-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-5 py-4 text-white shadow-sm">
        <div className="flex items-center gap-3.5">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-12 w-12 rounded-2xl border-2 border-white/40 object-cover"
            />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-lg font-extrabold text-white">
              {user.name[0]}
            </span>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold">
                {lang === 'bn'
                  ? `স্বাগতম, ${user.nameBn}`
                  : `Welcome, ${user.name}`}
              </h2>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                {lang === 'bn'
                  ? `টিয়ার ${user.tier} · ট্রাস্ট ${user.trustScore}/100`
                  : `Tier ${user.tier} · Trust ${user.trustScore}/100`}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-emerald-50">
              {user.neighborhood} · {user.flatAddress} ·{' '}
              {lang === 'bn'
                ? `সময়মতো ফেরত: ${user.onTimeReturns}/${user.totalBorrows}`
                : `On-Time Returns: ${user.onTimeReturns}/${user.totalBorrows}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-xs hover:bg-emerald-50"
        >
          <UserCheck className="h-3.5 w-3.5" />
          {lang === 'bn' ? 'প্রোফাইল ও ট্রাস্ট' : 'Profile & Trust'}
        </button>
      </section>

      {/* 3 Personal Management Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setSection('incoming')}
          className={`hc-card smooth-card rounded-2xl border p-4 text-left ${
            section === 'incoming'
              ? 'border-emerald-500 bg-emerald-50/70'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{lang === 'bn' ? 'আসা রিকোয়েস্ট' : 'Incoming Requests'}</span>
            <HandHeart className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {incomingRequests.length}{' '}
            {pendingIncomingCount > 0 && (
              <span className="ml-1 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] text-white">
                {pendingIncomingCount} {lang === 'bn' ? 'অ্যাকশন' : 'action'}
              </span>
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSection('created')}
          className={`hc-card smooth-card rounded-2xl border p-4 text-left ${
            section === 'created'
              ? 'border-emerald-500 bg-emerald-50/70'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{lang === 'bn' ? 'আমি যা তৈরি করেছি' : 'My Created Posts'}</span>
            <Package className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {totalCreatedCount}{' '}
            <span className="text-xs font-semibold text-emerald-700">
              {lang === 'bn' ? 'ল্যান্ডিং পেজে লাইভ' : 'live on page'}
            </span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSection('trust')}
          className={`hc-card smooth-card rounded-2xl border p-4 text-left ${
            section === 'trust'
              ? 'border-emerald-500 bg-emerald-50/70'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{lang === 'bn' ? 'নোটিফিকেশন ও ট্রাস্ট' : 'Alerts & Trust'}</span>
            <Bell className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {notificationCount}{' '}
            <span className="text-xs font-semibold text-slate-500">
              {lang === 'bn' ? 'সক্রিয় আপডেট' : 'active updates'}
            </span>
          </p>
        </button>
      </div>

      {/* SECTION 1: INCOMING REQUESTS TO ME */}
      {section === 'incoming' && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            {lang === 'bn'
              ? 'আপনার জিনিসের জন্য আসা রিকোয়েস্টসমূহ'
              : 'Requests From Neighbors for Your Items'}
          </h3>

          {incomingRequests.length === 0 ? (
            <div className="hc-card rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              {lang === 'bn'
                ? 'এখনো আপনার কোনো জিনিসের জন্য নতুন রিকোয়েস্ট আসেনি।'
                : 'No incoming borrow requests for your items yet.'}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className={`hc-card rounded-2xl border p-5 ${
                    req.status === 'overdue' || req.status === 'disputed'
                      ? 'border-rose-300 bg-rose-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          req.status === 'overdue'
                            ? 'bg-rose-600 text-white'
                            : req.status === 'approved'
                              ? 'bg-indigo-100 text-indigo-800'
                              : req.status === 'returned'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {req.status === 'overdue' && <AlertTriangle className="h-3 w-3" />}
                        {req.status}
                      </span>
                      <h4 className="mt-1.5 text-sm font-bold text-slate-900">{req.itemTitle}</h4>
                      <p className="text-xs text-slate-500">
                        {lang === 'bn' ? 'ধার নিতে চান:' : 'Borrower:'}{' '}
                        <strong>{req.borrowerName}</strong> (Tier {req.borrowerTier} · Trust{' '}
                        {req.borrowerTrustScore})
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-bold text-slate-800">{req.durationHours}h</p>
                      <p className="text-slate-500">Deposit: ৳{req.depositHeldBdt}</p>
                    </div>
                  </div>

                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                    "{req.note}" · Due: <strong>{req.dueAt}</strong>
                  </p>

                  {req.status === 'pending' && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onApproveRequest(req.id)}
                        className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        {lang === 'bn'
                          ? 'অ্যাপ্রুভ ও OTP তৈরি করুন'
                          : 'Approve & Generate OTP'}
                      </button>
                    </div>
                  )}

                  {req.status === 'approved' && (
                    <div className="mt-3 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-900">
                          {lang === 'bn' ? 'হ্যান্ডওভার OTP যাচাই' : 'Verify Handover OTP'}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 font-mono font-bold text-indigo-700">
                          OTP: {req.handoverOtp}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={4}
                          value={otpInputs[req.id] ?? ''}
                          onChange={(e) => {
                            setOtpInputs((p) => ({ ...p, [req.id]: e.target.value }));
                            setOtpErrors((p) => ({ ...p, [req.id]: '' }));
                          }}
                          placeholder="4-digit OTP"
                          className="w-32 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const ok = onVerifyHandoverOtp(req.id, (otpInputs[req.id] ?? '').trim(), {
                              working: true,
                              noCracks: true,
                              accessoriesComplete: true,
                            });
                            if (!ok) {
                              setOtpErrors((p) => ({
                                ...p,
                                [req.id]: lang === 'bn' ? 'ভুল OTP কোড!' : 'Invalid OTP!',
                              }));
                            }
                          }}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
                        >
                          {lang === 'bn' ? 'যাচাই ও হস্তান্তর' : 'Verify & Handover'}
                        </button>
                      </div>
                      {otpErrors[req.id] && (
                        <p className="text-[11px] font-semibold text-rose-600">
                          {otpErrors[req.id]}
                        </p>
                      )}
                    </div>
                  )}

                  {(req.status === 'borrowed' || req.status === 'overdue') && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onConfirmReturn(req.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lang === 'bn' ? 'নিরাপদ ফেরত নিশ্চিত' : 'Confirm Return'}
                      </button>
                      {req.status === 'overdue' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onSendReminder(req)}
                            className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800"
                          >
                            {lang === 'bn' ? 'রিমাইন্ডার পাঠান' : 'Send Reminder'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onReportNonReturn(req.id)}
                            className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            {lang === 'bn' ? 'রিপোর্ট ও ব্ল্যাকলিস্ট' : 'Report Non-Return'}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: ALERTS & TRUST MANAGEMENT */}
      {section === 'trust' && (
        <section className="grid gap-6 md:grid-cols-2">
          <div className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Bell className="h-4 w-4 text-amber-600" />
              {lang === 'bn' ? 'সক্রিয় নোটিফিকেশন' : 'Active Notifications'}
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {notificationCount === 0 ? (
                <p className="text-slate-500">
                  {lang === 'bn'
                    ? 'এই মুহূর্তে কোনো পেন্ডিং অ্যাকশন বা নোটিফিকেশন নেই।'
                    : 'No pending actions or notifications right now.'}
                </p>
              ) : (
                <>
                  {incomingRequests
                    .filter((r) => r.status === 'pending')
                    .map((r) => (
                      <div
                        key={`notif-in-${r.id}`}
                        className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900"
                      >
                        <strong>{r.borrowerName}</strong>{' '}
                        {lang === 'bn'
                          ? `আপনার "${r.itemTitle}" ধার চেয়েছেন — অ্যাপ্রুভ করুন।`
                          : `requested "${r.itemTitle}" — approve to generate OTP.`}
                      </div>
                    ))}
                  {incomingRequests
                    .filter((r) => r.status === 'approved')
                    .map((r) => (
                      <div
                        key={`notif-otp-${r.id}`}
                        className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-indigo-900"
                      >
                        {lang === 'bn'
                          ? `"${r.itemTitle}" হ্যান্ডওভারের সময় ${r.borrowerName}-এর কাছ থেকে ৪-ডিজিট OTP যাচাই করুন।`
                          : `Verify 4-digit OTP from ${r.borrowerName} when handing over "${r.itemTitle}".`}
                      </div>
                    ))}
                  {fulfilledMyNeeds.map((n) => (
                    <div
                      key={`notif-need-${n.id}`}
                      className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-900"
                    >
                      {lang === 'bn'
                        ? `প্রয়োজন বোর্ড: "${n.title}" দিতে চেয়েছেন `
                        : `Need Board: "${n.title}" offered by `}
                      <strong>{n.fulfilledBy ?? (lang === 'bn' ? 'একজন প্রতিবেশী' : 'a neighbor')}</strong>
                    </div>
                  ))}
                  {outgoingRequests
                    .filter((r) => r.status === 'approved')
                    .map((r) => (
                      <div
                        key={`notif-out-${r.id}`}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900"
                      >
                        {lang === 'bn'
                          ? `"${r.itemTitle}" অ্যাপ্রুভ হয়েছে! পিকআপ OTP:`
                          : `"${r.itemTitle}" approved! Pickup OTP:`}{' '}
                        <strong className="font-mono">{r.handoverOtp}</strong>
                      </div>
                    ))}
                </>
              )}
            </div>

            {/* Mobile Push & SMS Alert Controls */}
            <div className="mt-4 space-y-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-indigo-950">
                  <Smartphone className="h-4 w-4 text-indigo-600" />
                  {lang === 'bn'
                    ? 'মোবাইল পুশ ও SMS অ্যালার্ট'
                    : 'Mobile Push & SMS Alerts'}
                </span>
                <button
                  type="button"
                  onClick={onSendTestAlert}
                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
                >
                  {lang === 'bn' ? 'টেস্ট অ্যালার্ট পাঠান' : 'Send Test Alert'}
                </button>
              </div>
              <p className="text-[11px] text-slate-600">
                {lang === 'bn'
                  ? `লগইন না থাকলেও কেউ রিকোয়েস্ট করলে আপনার ফোনে (${user.phone}) অ্যালার্ট যাবে।`
                  : `Get instant alerts on your phone (${user.phone}) even when not logged in.`}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await requestMobilePushPermission();
                    setPushStatus(res);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    pushStatus === 'granted'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'border border-indigo-300 bg-white text-indigo-700 hover:bg-indigo-50'
                  }`}
                >
                  {pushStatus === 'granted'
                    ? lang === 'bn'
                      ? '✓ ব্রাউজার পুশ চালু আছে'
                      : '✓ Browser Push Enabled'
                    : lang === 'bn'
                      ? 'পুশ নোটিফিকেশন চালু করুন'
                      : 'Enable Browser Push'}
                </button>
                <button
                  type="button"
                  onClick={onToggleSmsAlerts}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    smsAlertsEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-600'
                  }`}
                >
                  {smsAlertsEnabled
                    ? lang === 'bn'
                      ? '✓ SMS অ্যালার্ট: চালু'
                      : '✓ SMS Alerts: ON'
                    : lang === 'bn'
                      ? 'SMS অ্যালার্ট: বন্ধ'
                      : 'SMS Alerts: OFF'}
                </button>
              </div>
            </div>
          </div>

          <div className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Award className="h-4 w-4 text-emerald-600" />
              {lang === 'bn' ? 'অ্যান্টি-থেফট ও ট্রাস্ট স্ট্যাটাস' : 'Anti-Theft & Trust Status'}
            </h3>
            <div className="mt-3 space-y-2.5 text-xs text-slate-700">
              <div className="hc-surface flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span>{lang === 'bn' ? 'টিয়ার লেভেল' : 'Trust Tier'}</span>
                <strong className="text-emerald-700">Tier {user.tier}</strong>
              </div>
              <div className="hc-surface flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span>{lang === 'bn' ? 'NID ভেরিফিকেশন' : 'NID Verification'}</span>
                <strong className="inline-flex items-center gap-1 text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user.nidVerified ? (lang === 'bn' ? 'ভেরিফায়েড' : 'Verified') : 'Pending'}
                </strong>
              </div>
              <div className="hc-surface flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span>{lang === 'bn' ? 'ফোন ভেরিফিকেশন' : 'Phone Verification'}</span>
                <strong className="inline-flex items-center gap-1 text-emerald-700">
                  <Lock className="h-3.5 w-3.5" />
                  {user.phoneVerified ? (lang === 'bn' ? 'ভেরিফায়েড' : 'Verified') : 'Pending'}
                </strong>
              </div>
              <div className="hc-surface flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span>{lang === 'bn' ? 'সময়মতো ফেরত ও ভাউচ' : 'On-Time Returns & Vouches'}</span>
                <strong>
                  {user.onTimeReturns}/{user.totalBorrows} · {user.vouchedByCount}{' '}
                  {lang === 'bn' ? 'ভাউচ' : 'vouches'}
                </strong>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2.5 text-[11px] text-indigo-950">
                <p className="font-bold text-indigo-900">
                  {lang === 'bn' ? 'টিয়ার ২ ও ৩ হওয়ার সহজ উপায়:' : 'How to reach Tier 2 & Tier 3:'}
                </p>
                <p className="mt-1">
                  • <strong>{lang === 'bn' ? 'টিয়ার ২:' : 'Tier 2:'}</strong>{' '}
                  {lang === 'bn'
                    ? '৩+ বার সময়মতো ফেরত ও NID ভেরিফিকেশন (সীমা ৳১০,০০০)।'
                    : '3+ on-time returns & verified NID (৳10,000 limit).'}
                </p>
                <p className="mt-0.5">
                  • <strong>{lang === 'bn' ? 'টিয়ার ৩:' : 'Tier 3:'}</strong>{' '}
                  {lang === 'bn'
                    ? 'ট্রাস্ট স্কোর ৯০+ হলেই আনলক (সীমা ৳৫০,০০০+ ও জামানত ছাড়)।'
                    : 'Reach Trust Score 90+ (৳50,000+ limit & Zero-Deposit).'}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: MY CREATED POSTS (LIVE ON LANDING PAGE) */}
      {section === 'created' && (
        <section className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'bn'
                ? 'আপনার পোস্ট ও বুকিংসমূহ'
                : 'Your Posts & Bookings'}
            </h3>
            <p className="text-xs text-slate-500">
              {lang === 'bn'
                ? 'আপনার যোগ করা জিনিস, প্রয়োজনের পোস্ট এবং রিপেয়ার বুকিংগুলো এখানে দেখাবে।'
                : 'Your listed items, need posts, and repair bookings appear here.'}
            </p>
          </div>

          {totalCreatedCount === 0 ? (
            <div className="hc-card rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              {lang === 'bn'
                ? 'আপনি এখনো কোনো জিনিস, প্রয়োজন বা রিপেয়ার তৈরি করেননি।'
                : 'You have not created any items, needs, or repair bookings yet.'}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myItems.map((item) => (
                <div
                  key={`created-item-${item.id}`}
                  className="hc-card flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                >
                  <div>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {lang === 'bn' ? 'জিনিস · ল্যান্ডিং পেজে লাইভ' : 'Item · Live on Landing'}
                    </span>
                    <h4 className="mt-1.5 text-sm font-bold text-slate-900">
                      {lang === 'bn' ? item.titleBn : item.title}
                    </h4>
                    <p className="text-slate-500">
                      {item.category} · {item.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGoToTab('borrow', `item-card-${item.id}`)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    {lang === 'bn' ? 'পেজে দেখুন' : 'View'}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {myNeeds.map((need) => (
                <div
                  key={`created-need-${need.id}`}
                  className="hc-card flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                >
                  <div>
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                      {lang === 'bn' ? 'প্রয়োজন · বোর্ডে লাইভ' : 'Need · Live on Board'}
                    </span>
                    <h4 className="mt-1.5 text-sm font-bold text-slate-900">{need.title}</h4>
                    <p className="text-slate-500">
                      {need.neededDuration} · {need.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGoToTab('needs', `need-card-${need.id}`)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    {lang === 'bn' ? 'পেজে দেখুন' : 'View'}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {myRepairs.map((rep) => (
                <div
                  key={`created-rep-${rep.id}`}
                  className="hc-card flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                >
                  <div>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {lang === 'bn' ? 'রিপেয়ার বুকিং' : 'Repair Booking'}
                    </span>
                    <h4 className="mt-1.5 text-sm font-bold text-slate-900">{rep.repairerName}</h4>
                    <p className="text-slate-500">
                      {rep.issue} · {rep.preferredSlot}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGoToTab('repair', `repair-card-${rep.id}`)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 font-bold text-amber-800 hover:bg-amber-100"
                  >
                    {lang === 'bn' ? 'পেজে দেখুন' : 'View'}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {outgoingRequests.map((req) => {
                const statusLabelBn: Record<string, string> = {
                  pending: 'অপেক্ষমাণ',
                  approved: 'অনুমোদিত (পিকআপের জন্য প্রস্তুত)',
                  borrowed: 'ধার নেওয়া হয়েছে',
                  overdue: 'মেয়াদোত্তীর্ণ',
                  returned: 'ফেরত দেওয়া হয়েছে',
                  disputed: 'অভিযোগ দায়ের',
                };
                return (
                  <div
                    key={`borrowed-req-${req.id}`}
                    className="hc-card flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                  >
                    <div>
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                        {lang === 'bn' ? 'আমি ধার নিয়েছি / অনুরোধ' : 'Borrowed / Requested'}
                      </span>
                      <h4 className="mt-1.5 text-sm font-bold text-slate-900">{req.itemTitle}</h4>
                      <p className="text-slate-500">
                        {lang === 'bn' ? `মালিক: ${req.lenderName}` : `Owner: ${req.lenderName}`} ·{' '}
                        {req.durationHours} {lang === 'bn' ? 'ঘণ্টা' : 'hrs'} ·{' '}
                        <span className="font-semibold text-slate-700">
                          {lang === 'bn' ? statusLabelBn[req.status] ?? req.status : req.status}
                        </span>
                      </p>
                      {req.status === 'approved' && (
                        <p className="mt-1 inline-block rounded-lg bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                          {lang === 'bn'
                            ? `পিকআপ OTP: ${req.handoverOtp}`
                            : `Pickup OTP: ${req.handoverOtp}`}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onGoToTab('borrow', `item-card-${req.itemId}`)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 font-bold text-sky-800 hover:bg-sky-100"
                    >
                      {lang === 'bn' ? 'পেজে দেখুন' : 'View'}
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
