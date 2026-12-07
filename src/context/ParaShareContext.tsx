import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_ITEMS,
  INITIAL_NEEDS,
  INITIAL_REPAIR_BOOKINGS,
  INITIAL_REQUESTS,
} from '../data/demoData';
import type {
  BorrowRequest,
  Language,
  NeedPost,
  RepairBooking,
  Repairer,
  ShareItem,
  UserProfile,
} from '../types';
import { sendMobileAlert } from '../utils/mobileNotify';
import { syncToNotion } from '../utils/notionSync';

const STORAGE_KEY = 'parashare_state_v4';

interface PersistedState {
  users: UserProfile[];
  activeUserId: string;
  isAuthenticated: boolean;
  items: ShareItem[];
  requests: BorrowRequest[];
  repairBookings: RepairBooking[];
  needs: NeedPost[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // ignore storage errors
  }
  return {
    users: DEMO_USERS,
    activeUserId: DEMO_USERS[0].id,
    isAuthenticated: false,
    items: INITIAL_ITEMS,
    requests: INITIAL_REQUESTS,
    repairBookings: INITIAL_REPAIR_BOOKINGS,
    needs: INITIAL_NEEDS,
  };
}

interface ParaShareContextValue {
  users: UserProfile[];
  activeUser: UserProfile;
  isAuthenticated: boolean;
  showAuthModal: boolean;
  setShowAuthModal: React.Dispatch<React.SetStateAction<boolean>>;
  requireAuth: (action: () => void) => void;
  items: ShareItem[];
  requests: BorrowRequest[];
  repairBookings: RepairBooking[];
  needs: NeedPost[];
  lang: Language;
  highContrast: boolean;
  isLoading: boolean;
  toast: string | null;
  actionRequiredCount: number;
  smsAlertsEnabled: boolean;
  setSmsAlertsEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  sendTestMobileAlert: () => Promise<void>;
  setLang: React.Dispatch<React.SetStateAction<Language>>;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  triggerLoader: (ms?: number) => void;
  notify: (msg: string) => void;
  loginUser: (userId: string) => void;
  registerUser: (newUser: UserProfile) => void;
  updateProfile: (updates: {
    name: string;
    phone: string;
    phoneVerified?: boolean;
    email?: string;
    neighborhood: string;
    flatAddress: string;
    avatarUrl?: string;
  }) => void;
  logout: () => void;
  resetDemo: () => void;
  addItem: (item: ShareItem) => void;
  updateItem: (item: ShareItem) => void;
  createBorrowRequest: (
    item: ShareItem,
    durationHours: number,
    note: string,
    depositBdt: number,
    feeTotalBdt: number
  ) => void;
  approveRequest: (reqId: string) => void;
  verifyHandoverOtp: (
    reqId: string,
    otpInput: string,
    checklist: { working: boolean; noCracks: boolean; accessoriesComplete: boolean }
  ) => boolean;
  confirmReturn: (reqId: string) => void;
  sendReminder: (req: BorrowRequest) => void;
  reportNonReturn: (reqId: string) => void;
  bookRepair: (repairer: Repairer, issue: string, preferredSlot: string) => void;
  addNeed: (post: NeedPost) => void;
  fulfillNeed: (needId: string) => void;
  adminToggleBlacklist: (userId: string) => void;
  adminPromoteTier: (userId: string) => void;
  adminResolveDispute: (reqId: string, action: 'return' | 'blacklist') => void;
  adminDeleteItem: (itemId: string) => void;
}

const ParaShareContext = createContext<ParaShareContextValue | null>(null);

export const ParaShareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialState(), []);

  const [users, setUsers] = useState<UserProfile[]>(initial.users);
  const [activeUserId, setActiveUserId] = useState<string>(initial.activeUserId);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    Boolean(initial.isAuthenticated)
  );
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [items, setItems] = useState<ShareItem[]>(initial.items);
  const [requests, setRequests] = useState<BorrowRequest[]>(initial.requests);
  const [repairBookings, setRepairBookings] = useState<RepairBooking[]>(initial.repairBookings);
  const [needs, setNeeds] = useState<NeedPost[]>(initial.needs);
  const [lang, setLang] = useState<Language>('bn');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [smsAlertsEnabled, setSmsAlertsEnabled] = useState<boolean>(true);

  const activeUser = users.find((u) => u.id === activeUserId) ?? users[0];

  useEffect(() => {
    try {
      const payload: PersistedState = {
        users,
        activeUserId,
        isAuthenticated,
        items,
        requests,
        repairBookings,
        needs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [users, activeUserId, isAuthenticated, items, requests, repairBookings, needs]);

  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [highContrast]);

  const triggerLoader = (ms = 280) => {
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
    }, ms);
  };

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const actionRequiredCount = useMemo(() => {
    const reqCount = requests.filter(
      (r) =>
        (r.lenderId === activeUserId &&
          (r.status === 'pending' || r.status === 'approved' || r.status === 'overdue')) ||
        (r.borrowerId === activeUserId && r.status === 'approved')
    ).length;
    const needCount = needs.filter(
      (n) => n.authorId === activeUserId && n.status === 'fulfilled'
    ).length;
    return reqCount + needCount;
  }, [requests, needs, activeUserId]);

  const loginUser = (userId: string) => {
    triggerLoader(300);
    setActiveUserId(userId);
    setIsAuthenticated(true);
    setShowAuthModal(false);
    const u = users.find((x) => x.id === userId);
    if (u) notify(`Welcome back, ${u.name}!`);
  };

  const registerUser = (newUser: UserProfile) => {
    triggerLoader(300);
    setUsers((prev) => [...prev, newUser]);
    setActiveUserId(newUser.id);
    setIsAuthenticated(true);
    setShowAuthModal(false);
    void syncToNotion('create_user', newUser as unknown as Record<string, unknown>);
    notify(`Verified & registered as Tier 1 Neighbor in ${newUser.neighborhood}!`);
  };

  const requireAuth = (action: () => void) => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      notify(
        lang === 'bn'
          ? 'এই কাজটি করতে অনুগ্রহ করে সাইন ইন বা রেজিস্টার করুন।'
          : 'Please Sign In or Register to continue.'
      );
      return;
    }
    action();
  };

  const updateProfile = (updates: {
    name: string;
    phone: string;
    phoneVerified?: boolean;
    email?: string;
    neighborhood: string;
    flatAddress: string;
    avatarUrl?: string;
  }) => {
    const phoneChanged = updates.phone !== activeUser.phone;
    const currentChanges = activeUser.phoneChangeCount ?? 0;
    if (phoneChanged && currentChanges >= 3) {
      notify(
        lang === 'bn'
          ? 'নিরাপত্তার কারণে ফোন নম্বর সর্বোচ্চ ৩ বার পরিবর্তন করা যায়।'
          : 'Phone number can only be changed up to 3 times.'
      );
      return;
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.id === activeUser.id
          ? {
              ...u,
              name: updates.name,
              nameBn: updates.name,
              phone: updates.phone,
              phoneVerified: phoneChanged
                ? updates.phoneVerified ?? true
                : u.phoneVerified ?? true,
              phoneChangeCount: phoneChanged ? currentChanges + 1 : currentChanges,
              email: updates.email,
              neighborhood: updates.neighborhood,
              flatAddress: updates.flatAddress,
              avatarUrl: updates.avatarUrl,
            }
          : u
      )
    );
    notify(
      lang === 'bn'
        ? '✓ আপনার প্রোফাইল তথ্য সফলভাবে আপডেট করা হয়েছে!'
        : '✓ Profile updated successfully!'
    );
  };

  const logout = () => setIsAuthenticated(false);

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(DEMO_USERS);
    setActiveUserId(DEMO_USERS[0].id);
    setItems(INITIAL_ITEMS);
    setRequests(INITIAL_REQUESTS);
    setRepairBookings(INITIAL_REPAIR_BOOKINGS);
    setNeeds(INITIAL_NEEDS);
    notify('Demo data restored to initial state.');
  };

  const addItem = (newItem: ShareItem) => {
    setItems((prev) => [newItem, ...prev]);
    void syncToNotion('create_item', newItem as unknown as Record<string, unknown>);
    notify(
      lang === 'bn'
        ? `✓ "${newItem.title}" (${newItem.neighborhood}) সফলভাবে যোগ করা হয়েছে!`
        : `✓ "${newItem.title}" listed in ${newItem.neighborhood}!`
    );
  };

  const updateItem = (updatedItem: ShareItem) => {
    setItems((prev) => prev.map((it) => (it.id === updatedItem.id ? updatedItem : it)));
    notify(
      lang === 'bn'
        ? `✓ "${updatedItem.title}"-এর তথ্য সফলভাবে আপডেট করা হয়েছে!`
        : `✓ Updated "${updatedItem.title}" successfully!`
    );
  };

  const createBorrowRequest = (
    target: ShareItem,
    durationHours: number,
    note: string,
    depositBdt: number,
    feeTotalBdt: number
  ) => {
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const dueDate = new Date(Date.now() + durationHours * 3600 * 1000);
    const dueStr = dueDate.toLocaleString('en-BD', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newReq: BorrowRequest = {
      id: `req-${Date.now()}`,
      itemId: target.id,
      itemTitle: target.title,
      lenderId: target.ownerId,
      lenderName: target.ownerName,
      borrowerId: activeUser.id,
      borrowerName: activeUser.name,
      borrowerTier: activeUser.tier,
      borrowerTrustScore: activeUser.trustScore,
      durationHours,
      depositHeldBdt: depositBdt,
      feeTotalBdt,
      status: 'pending',
      handoverOtp: otp,
      conditionChecklist: { working: true, noCracks: true, accessoriesComplete: true },
      requestedAt: 'Just now',
      dueAt: dueStr,
      note,
    };

    setRequests((prev) => [newReq, ...prev]);
    setItems((prev) =>
      prev.map((it) => (it.id === target.id ? { ...it, status: 'reserved' } : it))
    );
    void syncToNotion('create_request', newReq as unknown as Record<string, unknown>);
    const lender = users.find((u) => u.id === target.ownerId);
    void sendMobileAlert({
      toPhone: lender?.phone,
      title: lang === 'bn' ? 'ParaShare: নতুন ধার রিকোয়েস্ট' : 'ParaShare: New Borrow Request',
      body:
        lang === 'bn'
          ? `${activeUser.name} আপনার "${target.title}" ধার চেয়েছেন (${durationHours} ঘণ্টা)।`
          : `${activeUser.name} requested "${target.title}" for ${durationHours}h.`,
      type: 'borrow_request',
      smsEnabled: smsAlertsEnabled,
    });
    notify(`Borrow request sent for "${target.title}"!`);
  };

  const approveRequest = (reqId: string) => {
    const req = requests.find((r) => r.id === reqId);
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'approved' } : r))
    );
    if (req) {
      const borrower = users.find((u) => u.id === req.borrowerId);
      void sendMobileAlert({
        toPhone: borrower?.phone,
        title: lang === 'bn' ? 'ParaShare: রিকোয়েস্ট অ্যাপ্রুভড' : 'ParaShare: Request Approved',
        body:
          lang === 'bn'
            ? `"${req.itemTitle}" অ্যাপ্রুভ হয়েছে! পিকআপ OTP: ${req.handoverOtp}`
            : `"${req.itemTitle}" approved! Pickup OTP: ${req.handoverOtp}`,
        type: 'request_approved',
        smsEnabled: smsAlertsEnabled,
      });
    }
    notify('Request approved! 4-Digit Handover OTP is ready.');
  };

  const verifyHandoverOtp = (
    reqId: string,
    otpInput: string,
    checklist: { working: boolean; noCracks: boolean; accessoriesComplete: boolean }
  ): boolean => {
    const req = requests.find((r) => r.id === reqId);
    if (!req || req.handoverOtp !== otpInput) return false;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId ? { ...r, status: 'borrowed', conditionChecklist: checklist } : r
      )
    );
    setItems((prev) =>
      prev.map((it) => (it.id === req.itemId ? { ...it, status: 'borrowed' } : it))
    );
    notify(`Handover OTP verified! "${req.itemTitle}" is now Borrowed.`);
    return true;
  };

  const confirmReturn = (reqId: string) => {
    const req = requests.find((r) => r.id === reqId);
    if (!req) return;
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'returned' } : r))
    );
    setItems((prev) =>
      prev.map((it) =>
        it.id === req.itemId
          ? { ...it, status: 'available', timesShared: it.timesShared + 1 }
          : it
      )
    );
    setUsers((prev) =>
      prev.map((u) =>
        u.id === req.borrowerId
          ? {
              ...u,
              trustScore: Math.min(100, u.trustScore + 2),
              onTimeReturns: u.onTimeReturns + 1,
              totalBorrows: u.totalBorrows + 1,
            }
          : u
      )
    );
    notify(`Safe return confirmed! Deposit ৳${req.depositHeldBdt} refunded & Trust Score boosted.`);
  };

  const sendReminder = (req: BorrowRequest) => {
    notify(`Overdue reminder sent to ${req.borrowerName} for "${req.itemTitle}".`);
  };

  const reportNonReturn = (reqId: string) => {
    const req = requests.find((r) => r.id === reqId);
    if (!req) return;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId ? { ...r, status: 'disputed', depositClaimed: true } : r
      )
    );
    setUsers((prev) =>
      prev.map((u) =>
        u.id === req.borrowerId
          ? { ...u, isBlacklisted: true, trustScore: Math.max(0, u.trustScore - 40) }
          : u
      )
    );
    notify(`Dispute filed! ${req.borrowerName} flagged & deposit ৳${req.depositHeldBdt} claimed.`);
  };

  const bookRepair = (repairer: Repairer, issue: string, preferredSlot: string) => {
    const booking: RepairBooking = {
      id: `rb-${Date.now()}`,
      repairerId: repairer.id,
      repairerName: repairer.name,
      requesterName: activeUser.name,
      issue,
      preferredSlot,
      status: 'scheduled',
      createdAt: 'Just now',
    };
    setRepairBookings((prev) => [booking, ...prev]);
    notify(`Repair booked with ${repairer.name} (${preferredSlot}).`);
  };

  const addNeed = (post: NeedPost) => {
    setNeeds((prev) => [post, ...prev]);
    void syncToNotion('create_need', { ...post, type: 'Need Request' });
    notify('Your neighborhood need has been posted!');
  };

  const fulfillNeed = (needId: string) => {
    const targetNeed = needs.find((n) => n.id === needId);
    setNeeds((prev) =>
      prev.map((n) =>
        n.id === needId ? { ...n, status: 'fulfilled', fulfilledBy: activeUser.name } : n
      )
    );
    if (targetNeed) {
      const author = users.find((u) => u.id === targetNeed.authorId);
      void sendMobileAlert({
        toPhone: author?.phone,
        title: lang === 'bn' ? 'ParaShare: প্রয়োজন বোর্ড আপডেট' : 'ParaShare: Need Fulfilled',
        body:
          lang === 'bn'
            ? `${activeUser.name} আপনার "${targetNeed.title}" দিতে চেয়েছেন।`
            : `${activeUser.name} offered to lend "${targetNeed.title}".`,
        type: 'need_fulfilled',
        smsEnabled: smsAlertsEnabled,
      });
    }
    notify('Thank you! Neighbor notified that you can lend this item.');
  };

  const sendTestMobileAlert = async () => {
    const result = await sendMobileAlert({
      toPhone: activeUser.phone,
      title: lang === 'bn' ? 'ParaShare টেস্ট অ্যালার্ট' : 'ParaShare Test Alert',
      body:
        lang === 'bn'
          ? `আপনার নম্বর (${activeUser.phone})-এ মোবাইল ও পুশ নোটিফিকেশন সক্রিয় আছে!`
          : `Mobile & push alerts are active for ${activeUser.phone}!`,
      type: 'test',
      smsEnabled: smsAlertsEnabled,
    });
    notify(
      lang === 'bn'
        ? `✓ টেস্ট অ্যালার্ট পাঠানো হয়েছে (Push: ${result.pushSent ? 'হ্যাঁ' : 'অনুমতি নেই'}, SMS: ${result.smsMode})`
        : `✓ Test alert sent (Push: ${result.pushSent ? 'Yes' : 'Off'}, SMS: ${result.smsMode})`
    );
  };

  const adminToggleBlacklist = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isBlacklisted: !u.isBlacklisted } : u))
    );
    notify('Updated neighbor blacklist status.');
  };

  const adminPromoteTier = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextTier = Math.min(3, u.tier + 1) as 1 | 2 | 3;
        const nextLimit = nextTier === 3 ? 50000 : nextTier === 2 ? 10000 : 1500;
        return {
          ...u,
          nidVerified: true,
          tier: nextTier,
          maxBorrowValueBdt: nextLimit,
          trustScore: Math.min(100, Math.max(u.trustScore, nextTier === 3 ? 92 : 80)),
        };
      })
    );
    notify('Neighbor verified & promoted to next Trust Tier!');
  };

  const adminResolveDispute = (reqId: string, action: 'return' | 'blacklist') => {
    if (action === 'return') confirmReturn(reqId);
    else reportNonReturn(reqId);
  };

  const adminDeleteItem = (itemId: string) => {
    setItems((prev) => prev.filter((it) => it.id !== itemId));
    notify('Listing removed by Community Admin.');
  };

  return (
    <ParaShareContext.Provider
      value={{
        users,
        activeUser,
        isAuthenticated,
        showAuthModal,
        setShowAuthModal,
        requireAuth,
        items,
        requests,
        repairBookings,
        needs,
        lang,
        highContrast,
        isLoading,
        toast,
        actionRequiredCount,
        smsAlertsEnabled,
        setSmsAlertsEnabled,
        sendTestMobileAlert,
        setLang,
        setHighContrast,
        triggerLoader,
        notify,
        loginUser,
        registerUser,
        updateProfile,
        logout,
        resetDemo,
        addItem,
        updateItem,
        createBorrowRequest,
        approveRequest,
        verifyHandoverOtp,
        confirmReturn,
        sendReminder,
        reportNonReturn,
        bookRepair,
        addNeed,
        fulfillNeed,
        adminToggleBlacklist,
        adminPromoteTier,
        adminResolveDispute,
        adminDeleteItem,
      }}
    >
      {children}
    </ParaShareContext.Provider>
  );
};

export function useParaShare(): ParaShareContextValue {
  const ctx = useContext(ParaShareContext);
  if (!ctx) throw new Error('useParaShare must be used inside ParaShareProvider');
  return ctx;
}
