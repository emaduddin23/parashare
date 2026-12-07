# ParaShare — Borrow. Repair. Sustain — Together.

**TechArenaX Vibe Coding Challenge — Season 01**  
- **Theme:** Theme 02 — Connect Communities  
- **Categories:** Environment & Responsible Living + Community Support & Collaboration  

## Problem & Solution
Urban households repeatedly buy rarely used items (power drills, ladders, wheelchairs, sewing machines) and discard repairable appliances due to lack of trusted local fixers and fear of theft/non-return when lending to neighbors.

**ParaShare** is a hyper-local neighborhood sharing, repair, and zero-waste web application with a built-in **5-Layer Anti-Theft & Return Protection System**.

## Implemented Features (100% Functional)
1. **Landing Page & Hybrid Neighbor Auth:**
   - **1-Click Quick Demo Entry** for judges (Tier 3 Trusted Neighbor or Tier 1 New Neighbor)
   - **Sign In** with demo credentials (`+880 1711-000111` / `demo1234` for Tier 3, or `+880 1819-000222` / `demo1234` for Tier 1)
   - **Neighbor Registration** with Area, Flat Address, NID Last 4 Digits, and Neighbor Invite/Vouch Code
2. **Neighborhood Borrow & Share Hub (with Area Proximity):** Search, category/area filtering (automatically shows your selected area first + nearby neighborhoods sorted by km), hourly/daily duration picker, 3 sharing modes (Free Share, Free + Refundable Deposit, Micro-Fee), and Add New Item modal.
3. **5-Layer Anti-Theft & Return Protection:**
   - NID & Address verification + Neighbor Vouching badges
   - Tiered Borrowing Limits (Tier 1 New Neighbors are automatically blocked from high-value items)
   - Refundable Escrow Deposit (with Tier 3 Zero-Deposit privilege)
   - 4-Digit Handover OTP + Condition Checklist verification
   - Overdue escalation, 1-click reminder, Non-Return/Theft flagging, and downloadable Digital Handover Proof
4. **Repair Hub:** Verified neighborhood fixers directory with ratings, starting fees, and repair booking modal.
5. **Community Need Board:** Post urgent/normal needs and let neighbors fulfill them with one click.
6. **Eco-Impact Dashboard:** Real-time calculation of BDT saved, CO2 prevented, shares by category, and top contributors leaderboard.
7. **Accessibility & Judge Demo Experience:** English / বাংলা toggle, High-Contrast mode, 1-click Demo Neighbor Switcher, and Demo Reset.

## Running Locally
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```
