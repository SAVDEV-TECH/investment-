# Vantex Capital — Complete Project & Architecture Documentation

> Comprehensive record of everything built for **Vantex Capital**, every setup and deployment step taken, the full system architecture, database schema, API endpoints, security rules, and operations runbook.

---

## 1. Executive Summary

**Vantex Capital** (Established 2018 · New Zealand — Founder: Smith Jones) is a full-stack cryptocurrency and financial trading investment platform built with **React + TypeScript + Tailwind CSS**, an **Express / Node.js** backend, **Firebase Authentication (Google Sign-In)**, and **Cloud Firestore Enterprise**, deployed live on **Google Cloud Run**.

| Property | Value |
| :--- | :--- |
| **Live Custom URL** | `https://vantex-invest.cloud.run` |
| **Default Cloud Run URL** | `https://vantex-capital-291252022039.europe-west2.run.app` |
| **GitHub Repository** | `https://github.com/SAVDEV-TECH/investment-` (`main` branch) |
| **Google Cloud Project** | `witty-gauge-8skhn` (Google Cloud Starter Tier, billing-free sandbox) |
| **Cloud Region** | `europe-west2` (London) |
| **Cloud Run Service** | `vantex-capital` (`nodejs22` runtime, `--no-build`, `--max=1`) |
| **Firestore Database** | `vantex-capital-db` (Firestore Enterprise Edition, real-time enabled) |
| **Administrator Account** | `savde388@gmail.com` (verified single-email admin bootstrap) |

---

## 2. Chronological Build & Deployment Log (Every Step Taken)

### Phase 1 — Discovery & Requirements
1. Analyzed the reference mobile UI screenshots (Investment Packages, Investor Registration, Login, Investor Dashboard, Transaction History, Withdrawal Request) and the Vantex Capital branding flyer.
2. Incorporated the full **Vantex Capital** company identity:
   - **Company Story** (Established 2018, New Zealand, Founder Smith Jones)
   - **Our Mission**, **Our Vision**, **5 Core Values** (*Transparency, Innovation, Professionalism, Integrity, Responsibility*), and **A Message From Our Founder**.
   - **5% Referral Bonus Program** with unique `VTX-XXXXXX` referral codes and `?ref=` invite links.
3. Applied responsible fintech design standards (variable target return ranges instead of misleading guaranteed-profit claims, plus an institutional Risk Disclosure).

### Phase 2 — Google Cloud & Firebase Infrastructure Provisioning
1. Connected Google Cloud (`savde388@gmail.com`) and verified Starter Tier eligibility.
2. Provisioned Starter Tier project **`witty-gauge-8skhn`** in region **`europe-west2`** and bound the workspace via `.firebaserc`.
3. Provisioned Firebase Web App (`1:291252022039:web:2dc085debb5efe0ecae552`) and saved client configuration to `firebase-applet-config.json`.
4. Created named **Cloud Firestore Enterprise** database **`vantex-capital-db`** in `europe-west2` with real-time updates enabled.
5. Enabled **Firebase Authentication (Google Sign-In)** and authorized `localhost`, both Cloud Run `.run.app` service URLs, and `vantex-invest.cloud.run`.

### Phase 3 — Initial Build & First Live Deployment
1. Scaffolded React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + Recharts + Lucide frontend and Express + Firebase Admin SDK backend (`server.js`).
2. Authored `firebase-blueprint.json` and `firestore.rules` (linted with `@firebase/eslint-plugin-security-rules`, 0 errors / 0 warnings) and passed an independent security audit with a **5/5** score.
3. Released `firestore.rules` to `cloud.firestore/vantex-capital-db`.
4. Deployed revision `vantex-capital-00001-r8q` to Google Cloud Run (`europe-west2`).
5. Mapped custom domain **`vantex-invest.cloud.run`** and authorized it for Google Sign-In.

### Phase 4 — Production Upgrade & Admin Operations Back-Office
1. **Removed all demo/sandbox wording and self-credit buttons** across the landing page, dashboard, and modals.
2. **Added Bank Transfer / Gateway Deposit Approval Workflow:** Investors submit transfer amount, bank, sender name, and payment reference -> stored as `Pending` -> Admin verifies & clicks **Approve & Credit** or **Decline** in the Back-Office.
3. **Built the Private Admin Operations Back-Office** (`src/components/AdminConsoleView.tsx`):
   - Executive KPI overview (investors, AUM, balances, pending deposits/withdrawals, pending KYC, open support tickets).
   - Searchable Investor Directory with direct **Treasury Credit** tool.
   - Deposit Approval Queue, Withdrawal Settlement Queue (with automatic balance refund on decline), Active Investment Weekly Cycle Distribution, KYC Compliance Queue, Support Desk replies, and Package Activation toggles.
4. **Added KYC Identity Verification** (`kyc_verifications` collection + Investor Portal `KYC Verify` tab + Admin KYC Queue).
5. **Added Live Crypto & FX Market Ticker** (`GET /api/markets` with 60s server cache + `MarketTicker.tsx` showing `BTC/USD`, `ETH/USD`, `SOL/USD`, `BNB/USD`, `XRP/USD`, `USDT/NGN`).
6. **Added In-App Notification Center** (`notifications` collection + Navbar bell badge & dropdown + Mark Read).
7. **Added Investor Support Ticket Desk** (`support_tickets` collection + Investor Portal `Support` tab + Admin reply/resolve workflow).
8. Updated `firebase-blueprint.json` and `firestore.rules` across all **11 collections**, verified `0 errors / 0 warnings` with ESLint, passed a second independent security audit with a **5/5** score, and released the ruleset to `vantex-capital-db`.
9. Built the production frontend bundle (`dist/`), pruned runtime dependencies (`express` and `firebase-admin`), and deployed revision **`vantex-capital-00002-8s4`** to Google Cloud Run (`Ready: True`).
10. Committed and pushed the complete repository to **`SAVDEV-TECH/investment-`** (`main` branch).

---

## 3. System Architecture

```mermaid
flowchart LR
    Browser["Investor & Admin Browser (React + Vite + Tailwind)"]
    Auth["Firebase Auth (Google Sign-In)"]
    CloudRun["Google Cloud Run (Express server.js + dist/)"]
    Firestore["Cloud Firestore Enterprise (vantex-capital-db)"]
    Markets["CoinGecko Public Price API (60s cache)"]

    Browser -->|"Google Sign-In Popup"| Auth
    Browser -->|"Real-time onSnapshot (read-only financial + own profile write)"| Firestore
    Browser -->|"HTTPS + Bearer Firebase ID Token (/api/*)"| CloudRun
    CloudRun -->|"verifyIdToken()"| Auth
    CloudRun -->|"Atomic Transactions (Firebase Admin SDK)"| Firestore
    CloudRun -->|"GET /api/markets"| Markets
```

### Security Architecture Principle
- **Zero client-side balance tampering:** All financial state (`wallets`, `deposits`, `investments`, `transactions`, `withdrawals`, `referrals`, `kyc_verifications`, `notifications`, `support_tickets`, `packages`) denies all client writes in `firestore.rules` (`allow create, update, delete: if false;`).
- Every financial mutation runs inside **atomic Firestore transactions** in `server.js` after cryptographically verifying the caller's Firebase ID token (`adminAuth.verifyIdToken`).
- Admin endpoints enforce `requireAdmin`, checking both `decoded.email === 'savde388@gmail.com'` and `decoded.email_verified === true`.
- The only client-writable collection is `/investors/{uid}` (contact & payout bank details), protected by strict owner-only rules, exact 10-field schema validation (`hasAll` + `hasOnly`), string length limits, regex validation, and immutable `ownerId`, `email`, and `createdAt`.

---

## 4. Repository File Structure

| File | Purpose |
| :--- | :--- |
| `server.js` | Express HTTP server, Firebase Admin SDK setup, package seeding, live market ticker cache, investor APIs, and Admin Operations Back-Office APIs |
| `src/App.tsx` | Root React state, `onAuthStateChanged` scoped real-time Firestore listeners, URL `?ref=` capture, auth popup fallback, and modal/toast orchestration |
| `src/firebase.ts` | Firebase Web SDK initialization (`firebase-applet-config.json`), named Firestore database binding (`vantex-capital-db`), Google Sign-In helper, and structured `FirestoreErrorInfo` handler |
| `src/api.ts` | Authenticated `fetch` helper attaching `Authorization: Bearer <idToken>` |
| `src/types.ts` | TypeScript interfaces, Nigerian banks list, KYC ID types, and `₦` Naira formatting utilities |
| `src/components/MarketTicker.tsx` | Live crypto & FX market ticker bar (`BTC`, `ETH`, `SOL`, `BNB`, `XRP`, `USDT/NGN`) |
| `src/components/Navbar.tsx` | Sticky header, Notification Center bell dropdown, Admin Back-Office button (admin-only), Investor Portal switcher, and Google Auth menu |
| `src/components/LandingView.tsx` | Public Home page (`/`): Hero, Value Pillars, quick navigation cards to Packages & About Us, and 5% Referral Bonus Program |
| `src/components/PackagesPage.tsx` | Dedicated Investment Packages page (`/packages`): Horizon filter pills (30/60/90-day), full 6-tier package grid, and interactive Return & Referral Estimator |
| `src/components/AboutPage.tsx` | Dedicated About Us page (`/about`): Company Story (Est. 2018, New Zealand), Mission, Vision, 5 Core Values, and Founder's Message from Smith Jones |
| `src/components/Footer.tsx` | Shared multi-page Footer with institutional Risk Disclosure |
| `src/components/DashboardView.tsx` | Authenticated Investor Portal with 8 tabs: Overview, Packages, Referrals, Ledger, Withdraw, KYC Verify, Support, and Profile & Bank |
| `src/components/AdminConsoleView.tsx` | Private Operations Back-Office for `savde388@gmail.com` (Executive KPIs, Deposits, Withdrawals, Investors + Direct Credit, Active Positions + Cycle Distribution, KYC Queue, Support Desk, Packages) |
| `src/components/DepositModal.tsx` | Bank Transfer / Gateway funding request modal |
| `src/components/InvestModal.tsx` | Package activation modal with live balance check and return estimates |
| `src/components/OnboardingModal.tsx` | Guided post-sign-in registration modal capturing investor contact & payout bank details (plus optional referral code) |
| `firebase-blueprint.json` | Canonical JSON schema documenting all 11 Firestore collections |
| `firestore.rules` | Audited (5/5) Cloud Firestore Security Rules |
| `firebase-applet-config.json` | Firebase Web App public client SDK config and `firestoreDatabaseId` |
| `.firebaserc` | Active Google Cloud / Firebase project binding (`witty-gauge-8skhn`) |
| `.gcloudignore` | Cloud Run source upload exclusions (keeps `dist/` and `node_modules/`, excludes `.git/`, `node_modules/.cache/`, maps, etc.) |
| `eslint.config.js` | ESLint v9 flat config for linting `firestore.rules` |
| `package.json` | Build scripts (`dev`, `build`, `start`, `lint:rules`) and lean runtime `dependencies` (`express`, `firebase-admin`) |

---

## 5. Firestore Collections & Security Rules Matrix (11 Collections)

All 11 collections live in Firestore Enterprise database `vantex-capital-db`:

| Collection | Client Read | Client Write | Managed By |
| :--- | :--- | :--- | :--- |
| `/packages/{packageId}` | Denied (served via `GET /api/packages`) | Denied | Backend Admin SDK |
| `/investors/{uid}` | `get`: Owner or Admin; `list`: Admin | `create`/`update`: Owner (strict 10-field validator); `delete`: Denied | Client Web SDK + Backend |
| `/kyc_verifications/{uid}` | `get`: Owner or Admin; `list`: Admin | Denied | Backend (`POST /api/kyc/submit`, `POST /api/admin/kyc/:uid`) |
| `/wallets/{uid}` | `get`: Owner or Admin; `list`: Admin | Denied | Backend Admin SDK atomic transactions |
| `/deposits/{depositId}` | `get`/`list`: Owner or Admin | Denied | Backend (`POST /api/deposits`, `POST /api/admin/deposits/:id`) |
| `/investments/{investmentId}` | `get`/`list`: Owner or Admin | Denied | Backend (`POST /api/investments`, `POST /api/admin/investments/:id/distribute`) |
| `/transactions/{transactionId}` | `get`/`list`: Owner or Admin | Denied | Backend Admin SDK audit ledger |
| `/withdrawals/{withdrawalId}` | `get`/`list`: Owner or Admin | Denied | Backend (`POST /api/withdrawals`, `POST /api/admin/withdrawals/:id`) |
| `/referrals/{referralId}` | `get`: Referrer, Referred, or Admin; `list`: Referrer or Admin | Denied | Backend (`POST /api/wallet/init`, `/api/referrals/apply`, `/api/investments`) |
| `/notifications/{notificationId}` | `get`/`list`: Owner only | Denied | Backend (`createNotification`, `POST /api/notifications/read`) |
| `/support_tickets/{ticketId}` | `get`/`list`: Owner or Admin | Denied | Backend (`POST /api/support`, `POST /api/admin/support/:id`) |

---

## 6. Backend API Reference (`server.js`)

### Public Endpoints
| Method & Path | Description |
| :--- | :--- |
| `GET /api/health` | Service health check |
| `GET /api/markets` | Live crypto/FX prices (`BTC`, `ETH`, `SOL`, `BNB`, `XRP`, `USDT/NGN`) with 60s cache and fallback |
| `GET /api/packages` | Returns active investment packages from Firestore (auto-seeds default 6 tiers if empty) |

### Authenticated Investor Endpoints (`Authorization: Bearer <Firebase ID Token>`)
| Method & Path | Description |
| :--- | :--- |
| `POST /api/wallet/init` | Initializes investor wallet, generates `VTX-XXXXXX` referral code, links optional `?ref=` code, returns `isAdmin` flag |
| `POST /api/deposits` | Submits Bank Transfer / Gateway funding request (`Pending`) + ledger entry + notification |
| `POST /api/investments` | Activates an investment package from `availableBalance`, triggers **5% referral bonus** on first package if referred |
| `POST /api/withdrawals` | Validates NUBAN & balance, deducts `availableBalance`, creates `Processing` withdrawal request + ledger entry |
| `POST /api/referrals/apply` | Links another investor's `VTX-XXXXXX` referral code (prevents self-referral or duplicate links) |
| `POST /api/kyc/submit` | Submits Government ID verification (`Pending` compliance review) |
| `POST /api/notifications/read` | Marks unread notifications as read |
| `POST /api/support` | Opens a categorized investor support ticket (`TKT-...`) |

### Admin Operations Endpoints (`requireAdmin`: `savde388@gmail.com` + `email_verified`)
| Method & Path | Description |
| :--- | :--- |
| `GET /api/admin/overview` | Aggregates executive KPIs, all investors, deposits, withdrawals, investments, KYC queue, referrals, support tickets, and packages |
| `POST /api/admin/deposits/:id` | `approve` (credits wallet + completes ledger + notifies investor) or `decline` |
| `POST /api/admin/investors/:uid/credit` | Direct treasury credit to an investor's wallet with custom audit note |
| `POST /api/admin/withdrawals/:id` | `approve` (marks Completed) or `decline` (refunds `availableBalance` atomically + notifies investor) |
| `POST /api/admin/investments/:id/distribute` | Credits 1 weekly cycle return to investor's wallet (and releases principal when final cycle completes) |
| `POST /api/admin/kyc/:uid` | `approve` (`Verified`) or `reject` (`Rejected` with note) |
| `POST /api/admin/support/:id` | Saves operations reply and marks ticket `Answered` or `Resolved` |
| `POST /api/admin/packages/:id` | Toggles package `active` status or updates min/max thresholds |

---

## 7. Investment Package Tiers

| Package | Entry Range (₦) | Duration | Target Monthly Benchmark* | Payout Schedule |
| :--- | :--- | :--- | :--- | :--- |
| **Starter Package** | ₦15,000 – ₦29,999 | 30 Days | 6% – 9% | Weekly (4 Cycles) |
| **Basic Package** | ₦30,000 – ₦46,999 | 30 Days | 8% – 11% | Weekly (4 Cycles) |
| **Growth Package** | ₦47,000 – ₦99,999 | 60 Days | 10% – 14% | Weekly (8 Cycles) |
| **Silver Package** | ₦100,000 – ₦499,999 | 60 Days | 12% – 16% | Weekly (8 Cycles) |
| **Gold Package** | ₦500,000 – ₦1,499,999 | 90 Days | 14% – 18% | Weekly (12 Cycles) |
| **Platinum Package** | ₦1,500,000 – ₦2,000,000 | 90 Days | 15% – 20% | Weekly (12 Cycles) |

*\*Target ranges are variable strategy benchmarks, not guaranteed profits.*

---

## 8. Operations Runbook (How to Operate Vantex Capital)

1. **Access Admin Back-Office:**
   - Open `https://vantex-invest.cloud.run` and sign in with **`savde388@gmail.com`**.
   - Click the amber **Admin Back-Office** button in the top navigation bar.
2. **Approve an Investor's Deposit:**
   - Open the **Deposits** tab -> confirm the investor's bank transfer reference against your bank statement -> click **Approve & Credit** (or **Decline**).
3. **Process a Withdrawal:**
   - Open the **Withdrawals** tab -> view the investor's Bank Name, Account Name, and 10-digit NUBAN -> settle via your bank -> click **Mark Paid** (or **Decline & Refund** to return funds to their wallet).
4. **Distribute Weekly Returns:**
   - Open **Active Positions** -> click **Distribute Weekly Cycle** on any active investment. On the final cycle, the principal is automatically returned alongside the final distribution.
5. **Verify KYC & Answer Support Tickets:**
   - Open **KYC Queue** to approve/reject submitted IDs, and **Support Desk** to reply and resolve investor inquiries.

---

## 9. Local Development & Redeployment Guide

### Run Locally
```bash
npm install
npm run build
npm start
# Open http://localhost:8080
```

### Lint & Release Firestore Security Rules
```bash
npm run lint:rules
gcloud alpha firebase security-rules release "cloud.firestore/vantex-capital-db" \
  --source=firestore.rules \
  --project="witty-gauge-8skhn" \
  --quiet
```

### Build & Redeploy to Google Cloud Run (Starter Tier)
```bash
npm install
npm run build
npm prune --omit=dev

CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy vantex-capital \
  --project="witty-gauge-8skhn" \
  --source . --no-build --base-image=nodejs22 --run-upload \
  --region=europe-west2 --allow-unauthenticated \
  --max=1 --no-cpu-boost \
  --labels=managed-by=antigravity --quiet
```

---

## 10. Recommended Future Enhancements (When Ready to Scale)
- **Automated Naira Payment Gateway:** Connect live **Paystack** or **Flutterwave** webhooks to `/api/deposits` for instant card/transfer settlement.
- **Transactional Emails:** Connect Resend or SendGrid in `server.js` alongside `createNotification()` to email investors on deposit approvals, weekly payouts, and withdrawals.
- **Upgrade Beyond Starter Tier:** When traffic grows beyond 1 Cloud Run instance or you want to attach a custom `.com` domain or Secret Manager API keys, upgrade project `witty-gauge-8skhn` to a standard billed Google Cloud project.
