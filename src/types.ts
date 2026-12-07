export type Language = 'en' | 'bn';

export type TrustTier = 1 | 2 | 3;

export type PricingMode = 'free' | 'deposit_only' | 'micro_fee';

export type ItemCategory =
  | 'Tools'
  | 'Medical'
  | 'Home & Garden'
  | 'Electronics'
  | 'Books & Study'
  | 'Event Gear';

export type ItemStatus = 'available' | 'reserved' | 'borrowed' | 'overdue';

export type RequestStatus =
  | 'pending'
  | 'approved'
  | 'borrowed'
  | 'overdue'
  | 'returned'
  | 'disputed';

export interface UserProfile {
  id: string;
  name: string;
  nameBn: string;
  neighborhood: string;
  lat?: number;
  lon?: number;
  flatAddress: string;
  phone: string;
  password?: string;
  phoneVerified?: boolean;
  phoneChangeCount?: number;
  email?: string;
  nidNumber?: string;
  inviteCode?: string;
  nidVerified: boolean;
  vouchedByCount: number;
  trustScore: number;
  tier: TrustTier;
  onTimeReturns: number;
  totalBorrows: number;
  itemsShared: number;
  maxBorrowValueBdt: number;
  isBlacklisted: boolean;
  isAdmin?: boolean;
  avatarColor: string;
  avatarUrl?: string;
}

export interface ShareItem {
  id: string;
  title: string;
  titleBn: string;
  category: ItemCategory;
  description: string;
  ownerId: string;
  ownerName: string;
  ownerTrustScore: number;
  neighborhood: string;
  lat?: number;
  lon?: number;
  replacementValueBdt: number;
  pricingMode: PricingMode;
  depositBdt: number;
  feeBdt: number;
  feeUnit: 'hour' | 'day';
  maxDurationHours: number;
  zeroDepositForTier3: boolean;
  minRequiredTier: TrustTier;
  co2SavedKg: number;
  status: ItemStatus;
  conditionNotes: string;
  timesShared: number;
  imageUrl?: string;
}

export interface BorrowRequest {
  id: string;
  itemId: string;
  itemTitle: string;
  lenderId: string;
  lenderName: string;
  borrowerId: string;
  borrowerName: string;
  borrowerTier: TrustTier;
  borrowerTrustScore: number;
  durationHours: number;
  depositHeldBdt: number;
  feeTotalBdt: number;
  status: RequestStatus;
  handoverOtp: string;
  conditionChecklist: {
    working: boolean;
    noCracks: boolean;
    accessoriesComplete: boolean;
  };
  requestedAt: string;
  dueAt: string;
  note: string;
  depositClaimed?: boolean;
}

export interface Repairer {
  id: string;
  name: string;
  specialty: string;
  specialtyBn: string;
  neighborhood: string;
  rating: number;
  jobsCompleted: number;
  startingFeeBdt: number;
  responseTime: string;
  verified: boolean;
  phone: string;
}

export interface RepairBooking {
  id: string;
  repairerId: string;
  repairerName: string;
  requesterId?: string;
  requesterName: string;
  issue: string;
  preferredSlot: string;
  status: 'scheduled' | 'completed';
  createdAt: string;
}

export interface NeedPost {
  id: string;
  authorId: string;
  authorName: string;
  neighborhood: string;
  title: string;
  titleBn?: string;
  details: string;
  detailsBn?: string;
  neededDuration: string;
  urgency: 'urgent' | 'normal';
  status: 'open' | 'fulfilled';
  fulfilledBy?: string;
  imageUrl?: string;
  createdAt: string;
}
