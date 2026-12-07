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

const STORAGE_KEY = 'parashare_state_v3';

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
  items: ShareItem[];
  requests: BorrowRequest[];
  repairBookings: RepairBooking[];
  needs: NeedPost[];
  lang: Language;
  highContrast: boolean;
  toast: string | null;
  actionRequiredCount: number;
  setLang: React.Dispatch<React.SetStateAction<Language>>;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  notify: (msg: string) => void;
  loginUser: (userId: string) => void;
  registerUser: (newUser: UserProfile) => void;
  logout: () => void;
  resetDemo: () => void;
  addItem: (item: ShareItem) => void;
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
  const [items, setItems] = useState<ShareItem[]>(initial.items);
  const [requests, setRequests] = useState<BorrowRequest[]>(initial.requests);
  const [repairBookings, setRepairBookings] = useState<RepairBooking[]>(initial.repairBookings);
  const [needs, setNeeds] = useState<NeedPost[]>(initial.needs);
  const [lang, setLang] = useState<Language>('bn');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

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

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const actionRequiredCount = useMemo(
    () =>
      requests.filter(
        (r) => r.status === 'pending' || r.status === 'approved' || r.status === 'overdue'
      ).length,
    [requests]
  );

  const loginUser = (userId: string) => {
    setActiveUserId(userId);
    setIsAuthenticated(true);
    const u = users.find((x) => x.id === userId);
    if (u) notify(`Welcome back, ${u.name}!`);
  };

  const registerUser = (newUser: UserProfile) => {
    setUsers((prev) => [...prev, newUser]);
    setActiveUserId(newUser.id);
    setIsAuthenticated(true);
    notify(`Verified & registered as Tier 1 Neighbor in ${newUser.neighborhood}!`);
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
    notify(`"${newItem.title}" listed in ${newItem.neighborhood}!`);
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
    notify(`Borrow request sent for "${target.title}"!`);
  };

  const approveRequest = (reqId: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'approved' } : r))
    );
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
    notify('Your neighborhood need has been posted!');
  };

  const fulfillNeed = (needId: string) => {
    setNeeds((prev) =>
      prev.map((n) =>
        n.id === needId ? { ...n, status: 'fulfilled', fulfilledBy: activeUser.name } : n
      )
    );
    notify('Thank you! Neighbor notified that you can lend this item.');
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
        items,
        requests,
        repairBookings,
        needs,
        lang,
        highContrast,
        toast,
        actionRequiredCount,
        setLang,
        setHighContrast,
        notify,
        loginUser,
        registerUser,
        logout,
        resetDemo,
        addItem,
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
