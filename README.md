# পাড়াশেয়ার (ParaShare)

**Hyper-Local Neighborhood Tool Sharing, Repair Hub & Zero-Waste Community Platform**

Built for **TechArenaX Vibe Coding Challenge — Season 01 (Theme 02: Connect Communities)**.

ParaShare enables neighbors in Bangladesh to safely lend and borrow rarely used tools, medical gear, and household items instead of buying duplicates—backed by a **5-layer Anti-Theft & Trust System**, **Verified Local Repair Hub**, **Community Need Board**, and **Live Eco-Impact Tracking**.

---

## Key Features

- **Bilingual Experience (বাংলা + EN) & Dark Mode:** Defaults to Bengali (`bn`) with instant `EN` switching and Dark Mode support.
- **Guest Privacy & Role-Gated Actions:**
  - Guests can browse public listings, repairers, open needs, and **area-level** eco-impact stats.
  - Private data (neighbor contributor leaderboard, repair booking history, fulfilled lender names) stays hidden from guests; interactive actions prompt Sign In / Registration.
- **Borrow & Share (`ধার ও শেয়ার`):**
  - OpenStreetMap Nominatim + GPS location search (`AreaAutocomplete`) with nearby-area Haversine distance sorting.
  - Smart Tool Match assistant and required photo upload for listed items.
- **Dedicated User Panel (`আমার প্যানেল`):**
  - **Incoming Requests:** Approve neighbor requests, verify **4-digit Handover OTP** with condition checklist, confirm returns, send overdue reminders, or report non-return.
  - **My Created Posts:** View items, need posts, and repair bookings created by you (synced live to the public landing page).
  - **Alerts & Trust:** Active notifications for borrow requests, pickup OTPs, and Need Board offers, plus **Browser Push (`Notification API`)** and **Serverless SMS (`/api/notify`)** controls.
- **Repair Hub (`রিপেয়ার হাব`):** Browse verified local fixers and book repair slots with full Bengali/English support.
- **Need Board (`প্রয়োজন বোর্ড`):** Post urgent or general neighborhood needs when an item isn't listed yet; neighbors can click **আমি দিতে পারব (I Can Lend)** to fulfill it.
- **5-Layer Anti-Theft & Trust Architecture:**
  1. Full Bangladesh NID validation (10, 13, or 17 digits)
  2. Firebase Phone OTP verification (`src/firebase.ts`)
  3. Trust Tiers (`Tier 1–3`) & Escrow deposit rules
  4. 4-digit Handover OTP + condition checklist
  5. Permanent Blacklist & Admin Panel moderation
- **Live Notion Database Sync (`api/notion.ts`):** Syncs items, neighbors, borrow requests, and need posts to Notion and verifies registered phone numbers against Notion on Sign In.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Auth & Location:** Firebase Phone Auth, OpenStreetMap Nominatim + Browser Geolocation
- **Backend / Serverless:** Vercel Serverless Functions (`api/notion.ts`, `api/notify.ts`) + Vite dev middleware (`vite.config.ts`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   - `NOTION_TOKEN` and `NOTION_DB_*` for live Notion database sync
   - *(Optional)* `SMS_GATEWAY_URL` and `SMS_API_KEY` for live carrier SMS alerts via `/api/notify` (runs in simulated mode locally when unset)

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Typecheck & production build:**
   ```bash
   npx tsc --noEmit && npm run build
   ```

---

## Quick Demo Sign-In

Use the built-in dummy user quick-fill buttons on the Sign In modal or enter:
- **Nusrat Jahan (Tier 3):** `+880 1711-000111` / `demo1234`
- **Tanvir Ahmed (Tier 1):** `+880 1819-000222` / `demo1234`
