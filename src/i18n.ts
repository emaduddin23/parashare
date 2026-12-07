import type { Language } from './types';

export const translations: Record<
  Language,
  {
    appName: string;
    tagline: string;
    themeBadge: string;
    tabBorrow: string;
    tabMyActivity: string;
    tabRepair: string;
    tabRequests: string;
    tabImpact: string;
    highContrast: string;
    resetDemo: string;
    activeNeighbor: string;
    trustScore: string;
    tier: string;
    maxLimit: string;
    verifiedNid: string;
    vouchedBy: string;
    neighbors: string;
    addItem: string;
    smartMatchBtn: string;
    searchPlaceholder: string;
    allCategories: string;
    allNeighborhoods: string;
    availableOnly: string;
    borrowNow: string;
    lockedAntiTheft: string;
    freeShare: string;
    depositOnly: string;
    microFee: string;
    replacementValue: string;
    co2Saved: string;
    bdtSaved: string;
    itemsSharedLabel: string;
    repairsDone: string;
    antiTheftTitle: string;
    antiTheftSubtitle: string;
    handoverOtp: string;
    verifyHandover: string;
    markReturned: string;
    reportNonReturn: string;
    exportProof: string;
    overdueBadge: string;
    bookRepair: string;
    postNeed: string;
    iCanLend: string;
    fulfilled: string;
  }
> = {
  en: {
    appName: 'ParaShare',
    tagline: 'Borrow. Repair. Sustain — Together.',
    themeBadge: 'Theme 02 · Connect Communities',
    tabBorrow: 'Borrow & Share',
    tabMyActivity: 'Handover & Trust',
    tabRepair: 'Repair Hub',
    tabRequests: 'Need Board',
    tabImpact: 'Eco Impact',
    highContrast: 'High Contrast',
    resetDemo: 'Reset Demo',
    activeNeighbor: 'Demo Neighbor',
    trustScore: 'Trust Score',
    tier: 'Tier',
    maxLimit: 'Max Value Limit',
    verifiedNid: 'NID & Address Verified',
    vouchedBy: 'Vouched by',
    neighbors: 'neighbors',
    addItem: '+ List Item',
    smartMatchBtn: 'Smart Tool Match',
    searchPlaceholder: 'Search drill, wheelchair, ladder, books...',
    allCategories: 'All Categories',
    allNeighborhoods: 'All Areas',
    availableOnly: 'Available Only',
    borrowNow: 'Request Borrow',
    lockedAntiTheft: 'Locked (Anti-Theft Tier)',
    freeShare: 'Free Share',
    depositOnly: 'Free + Refundable Deposit',
    microFee: 'Micro-Fee',
    replacementValue: 'Item Value',
    co2Saved: 'CO2 Prevented',
    bdtSaved: 'Community BDT Saved',
    itemsSharedLabel: 'Successful Shares',
    repairsDone: 'Items Repaired',
    antiTheftTitle: '5-Layer Anti-Theft & Return Protection',
    antiTheftSubtitle:
      'NID verification, Tiered Value Limits, Refundable Escrow Deposit, 4-Digit Handover OTP & Permanent Blacklist.',
    handoverOtp: 'Handover OTP',
    verifyHandover: 'Verify OTP & Handover',
    markReturned: 'Confirm Safe Return',
    reportNonReturn: 'Report Non-Return / Theft',
    exportProof: 'Handover Proof',
    overdueBadge: 'OVERDUE',
    bookRepair: 'Book Repair',
    postNeed: '+ Post a Need',
    iCanLend: 'I Can Lend This',
    fulfilled: 'Fulfilled',
  },
  bn: {
    appName: 'পাড়াশেয়ার (ParaShare)',
    tagline: 'ধার করুন, মেরামত করুন, অপচয় কমান — একসাথে।',
    themeBadge: 'থিম ০২ · Connect Communities',
    tabBorrow: 'ধার ও শেয়ার',
    tabMyActivity: 'হ্যান্ডওভার ও ট্রাস্ট',
    tabRepair: 'রিপেয়ার হাব',
    tabRequests: 'প্রয়োজন বোর্ড',
    tabImpact: 'পরিবেশ প্রভাব',
    highContrast: 'হাই কনট্রাস্ট',
    resetDemo: 'ডেমো রিসেট',
    activeNeighbor: 'ডেমো প্রতিবেশী',
    trustScore: 'ট্রাস্ট স্কোর',
    tier: 'টিয়ার',
    maxLimit: 'সর্বোচ্চ সীমা',
    verifiedNid: 'NID ও ঠিকানা ভেরিফায়েড',
    vouchedBy: 'গ্যারান্টি দিয়েছেন',
    neighbors: 'জন প্রতিবেশী',
    addItem: '+ জিনিস যোগ করুন',
    smartMatchBtn: 'স্মার্ট টুল ম্যাচ',
    searchPlaceholder: 'ড্রিল, হুইলচেয়ার, ল্যাডার, বই খুঁজুন...',
    allCategories: 'সব ক্যাটাগরি',
    allNeighborhoods: 'সব এলাকা',
    availableOnly: 'শুধু Available',
    borrowNow: 'ধার নিতে চান',
    lockedAntiTheft: 'লকড (Anti-Theft সুরক্ষা)',
    freeShare: 'সম্পূর্ণ ফ্রি',
    depositOnly: 'ফ্রি + ফেরতযোগ্য জামানত',
    microFee: 'স্বল্প ভাড়া',
    replacementValue: 'বাজার মূল্য',
    co2Saved: 'CO2 সাশ্রয়',
    bdtSaved: 'মোট টাকা সাশ্রয়',
    itemsSharedLabel: 'সফল শেয়ার',
    repairsDone: 'মেরামত সম্পন্ন',
    antiTheftTitle: '৫-স্তরের Anti-Theft ও রিটার্ন সুরক্ষা',
    antiTheftSubtitle:
      'NID ভেরিফিকেশন, টিয়ার লিমিট, ফেরতযোগ্য ডিপোজিট, ৪-ডিজিট হ্যান্ডওভার OTP এবং পার্মানেন্ট ব্ল্যাকলিস্ট।',
    handoverOtp: 'হ্যান্ডওভার OTP',
    verifyHandover: 'OTP যাচাই ও হ্যান্ডওভার',
    markReturned: 'নিরাপদ ফেরত নিশ্চিত করুন',
    reportNonReturn: 'ফেরত না দেওয়ার রিপোর্ট',
    exportProof: 'হ্যান্ডওভার প্রুফ',
    overdueBadge: 'সময় পার হয়েছে',
    bookRepair: 'রিপেয়ার বুক করুন',
    postNeed: '+ প্রয়োজন পোস্ট করুন',
    iCanLend: 'আমি দিতে পারব',
    fulfilled: 'সমাধান হয়েছে',
  },
};
