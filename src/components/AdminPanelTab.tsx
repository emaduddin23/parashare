import React from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Package,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  BorrowRequest,
  Language,
  NeedPost,
  RepairBooking,
  ShareItem,
  UserProfile,
} from '../types';

interface AdminPanelTabProps {
  users: UserProfile[];
  items: ShareItem[];
  requests: BorrowRequest[];
  repairBookings: RepairBooking[];
  needs: NeedPost[];
  lang: Language;
  onToggleBlacklist: (userId: string) => void;
  onVerifyNidAndBoostTier: (userId: string) => void;
  onResolveDispute: (reqId: string, action: 'return' | 'blacklist') => void;
  onDeleteItem: (itemId: string) => void;
}

export const AdminPanelTab: React.FC<AdminPanelTabProps> = ({
  users,
  items,
  requests,
  repairBookings,
  needs,
  lang,
  onToggleBlacklist,
  onVerifyNidAndBoostTier,
  onResolveDispute,
  onDeleteItem,
}) => {
  const overdueOrDisputed = requests.filter(
    (r) => r.status === 'overdue' || r.status === 'disputed'
  );
  const blacklistedCount = users.filter((u) => u.isBlacklisted).length;

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <section className="hc-card rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-slate-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">
              <ShieldCheck className="h-4 w-4" />
              {lang === 'bn'
                ? 'কমিউনিটি অ্যাডমিন ও মডারেটর কন্ট্রোল'
                : 'Community Admin & Anti-Theft Control Center'}
            </span>
            <p className="mt-1.5 text-sm text-slate-600">
              {lang === 'bn'
                ? 'সব প্রতিবেশী, ডিসপিউট/বকেয়া, ব্ল্যাকলিস্ট, ও লিস্টেড আইটেম এক জায়গা থেকে মনিটর ও নিয়ন্ত্রণ করুন।'
                : 'Monitor all neighbors, verify NID/Tiers, resolve overdue/theft disputes, and moderate listings.'}
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>
              Repair Bookings: <strong>{repairBookings.length}</strong> · Need Posts:{' '}
              <strong>{needs.length}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Admin KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{lang === 'bn' ? 'মোট প্রতিবেশী' : 'Total Neighbors'}</span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{users.length}</p>
        </div>

        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{lang === 'bn' ? 'মোট আইটেম' : 'Listed Items'}</span>
            <Package className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{items.length}</p>
        </div>

        <div className="hc-card rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-rose-700">
            <span>{lang === 'bn' ? 'ওভারডিউ / ডিসপিউট' : 'Overdue / Disputes'}</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-900">
            {overdueOrDisputed.length}
          </p>
        </div>

        <div className="hc-card rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{lang === 'bn' ? 'ব্ল্যাকলিস্টেড' : 'Blacklisted'}</span>
            <Ban className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{blacklistedCount}</p>
        </div>
      </div>

      {/* Overdue & Dispute Queue */}
      <section className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <ShieldAlert className="h-5 w-5 text-rose-600" />
          {lang === 'bn'
            ? 'ডিসপিউট ও ওভারডিউ সমাধান কিউ'
            : 'Overdue & Non-Return Dispute Resolution'}
        </h3>

        {overdueOrDisputed.length === 0 ? (
          <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            No active overdue or disputed cases! Community trust is healthy.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {overdueOrDisputed.map((req) => (
              <div
                key={req.id}
                className="hc-surface flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {req.itemTitle}{' '}
                    <span className="ml-1 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] uppercase text-white">
                      {req.status}
                    </span>
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    Lender: <strong>{req.lenderName}</strong> · Borrower:{' '}
                    <strong>{req.borrowerName}</strong> · Deposit: ৳{req.depositHeldBdt} · Due:{' '}
                    {req.dueAt}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onResolveDispute(req.id, 'return')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Force Return & Clear
                  </button>
                  {req.status !== 'disputed' && (
                    <button
                      type="button"
                      onClick={() => onResolveDispute(req.id, 'blacklist')}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Claim Deposit & Blacklist
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Neighbor Moderation Table */}
      <section className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-bold text-slate-900">
          {lang === 'bn'
            ? 'প্রতিবেশী ভেরিফিকেশন ও ব্ল্যাকলিস্ট ম্যানেজমেন্ট'
            : 'Neighbor Verification, Tiers & Blacklist Control'}
        </h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Neighbor</th>
                <th className="py-2 pr-3">Area</th>
                <th className="py-2 pr-3">Trust / Tier</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-bold text-slate-900">{u.name}</p>
                    <p className="text-[11px] text-slate-500">{u.phone}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-600">{u.neighborhood}</td>
                  <td className="py-2.5 pr-3">
                    <span className="font-bold text-emerald-700">{u.trustScore}/100</span> · Tier{' '}
                    {u.tier}
                  </td>
                  <td className="py-2.5 pr-3">
                    {u.isBlacklisted ? (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        BLACKLISTED
                      </span>
                    ) : u.isAdmin ? (
                      <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        ADMIN
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        ACTIVE
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 text-right">
                    {!u.isAdmin && (
                      <div className="inline-flex gap-1.5">
                        {u.tier < 3 && !u.isBlacklisted && (
                          <button
                            type="button"
                            onClick={() => onVerifyNidAndBoostTier(u.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <UserCheck className="h-3 w-3" />
                            Promote Tier
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleBlacklist(u.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold ${
                            u.isBlacklisted
                              ? 'bg-slate-800 text-white hover:bg-slate-900'
                              : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          <Ban className="h-3 w-3" />
                          {u.isBlacklisted ? 'Unblock' : 'Blacklist'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Items Moderation */}
      <section className="hc-card rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-bold text-slate-900">
          {lang === 'bn'
            ? 'সব লিস্টেড আইটেম মডারেশন'
            : `All Listed Items Moderation (${items.length})`}
        </h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="hc-surface flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">{item.title}</p>
                <p className="text-[11px] text-slate-500">
                  {item.ownerName} · {item.neighborhood} · ৳{item.replacementValueBdt} ·{' '}
                  <span className="uppercase">{item.status}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteItem(item.id)}
                title="Remove listing"
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
