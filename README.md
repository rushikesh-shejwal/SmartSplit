# SmartSplit — AI-Assisted Group Expense Splitting & Receipt Rewards Platform

**SmartSplit** is a full-stack Web and Android application developed as a **BE Computer Science Final-Year Project (SPPU)** by **Rushikesh, Yogesh, Akshay, and Sakshi**.

It solves the two biggest everyday problems with shared expenses—**manual bill entry fatigue** and **delayed repayments**—by combining real-time expense splitting (`₹`) with **Gemini AI receipt scanning**, **duplicate-bill anti-cheat detection**, and a **SmartCoins & Voucher Store** rewards loop.

---

## Live Deployment

- **Web App:** https://smartsplit-iota-ruddy.vercel.app
- **Android App:** Built with Capacitor (`com.smartsplit.app`)

---

## Key Features

- **AI Receipt Scanner (`/api/scan-receipt`):** Upload or snap a photo of a restaurant/grocery bill directly from your phone camera. Google Gemini Vision extracts the merchant, total amount, date, and category to auto-fill the expense form.
- **Duplicate-Bill Fraud Detection:** Uses **SHA-256 image hashing** (`imageHash`) and normalized receipt fingerprinting (`merchant|date|amount`) in `receiptScans` to prevent users from scanning the same bill twice for bonus coins.
- **SmartCoins & Voucher Store (`/rewards`):**
  - Earn **+25 SmartCoins** for each verified unique receipt scan (`₹50+`).
  - Earn **+10 SmartCoins** for manual expenses (`₹50+`, capped at `50 coins/day`).
  - Earn **+20 SmartCoins** whenever you settle a pending debt.
  - Redeem coins for simulated brand vouchers with unique generated `SMRT-XXXXXX` coupon codes and view your full passbook in **Coin History**.
- **Flexible Expense Splitting:** Split 1-on-1 or group bills equally, by percentage, or by exact amounts (`₹`) with live balance tracking.
- **Automated Reminders & Insights:** Monthly AI spending analysis and scheduled payment reminder emails powered by Inngest and Resend.
- **Android Support (Capacitor):** Mobile-first bottom navigation bar, rear camera capture (`capture="environment"`), and native `WindowInsets` safe-area support in `MainActivity.java`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, Tailwind CSS, shadcn/ui, Recharts |
| **Authentication** | Clerk (`@clerk/nextjs` v7) with JWT integration |
| **Backend & Database** | Convex Cloud (8 indexed tables: `users`, `groups`, `expenses`, `settlements`, `receiptScans`, `coinTransactions`, `vouchers`, `redeemedVouchers`) |
| **AI & Automation** | Google Gemini Vision API (`@google/generative-ai`), Inngest, Resend |
| **Mobile (Android)** | Capacitor (`@capacitor/android`) |

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment variables:**  
   Create a `.env` file in the project root:
   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   CLERK_JWT_ISSUER_DOMAIN=
   GEMINI_API_KEY=
   RESEND_API_KEY=
   ```

3. **Start Convex backend & database sync (Terminal 1):**
   ```bash
   npx convex dev
   ```
   *(This creates `.env.local` with `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL`.)*

4. **Start the Next.js development server (Terminal 2):**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Android build (Capacitor):**
   ```bash
   npx cap sync android
   ```
   Open the `android/` folder in **Android Studio** and build the `.apk` via **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

---

## Project Team (BE Computer Science — SPPU)

- **Rushikesh**
- **Yogesh**
- **Akshay**
- **Sakshi**
