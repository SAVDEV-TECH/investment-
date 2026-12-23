# Vantex Capital

Cryptocurrency & financial trading investment platform with an authenticated Investor Portal, 5% Referral Bonus Program, KYC Verification, Live Market Ticker, Support Desk, and private Admin Operations Back-Office.

**Live URL:** https://vantex-invest.cloud.run  
**Full Documentation:** See [DOCUMENTATION.md](./DOCUMENTATION.md) for the complete architecture, chronological build log, database schema, API reference, security rules matrix, and operations runbook.

## Features

- **Public Landing Page:** Brand story (Established 2018, New Zealand — Smith Jones), Mission, Vision, Core Values, 6 tiered investment packages (`₦15,000`–`₦2,000,000`), live crypto/FX market ticker, and interactive Return & Referral Estimator.
- **Investor Portal:**
  - Google Sign-In authentication (Firebase Auth)
  - Real-time wallet balances, active investment positions, and portfolio equity curve
  - Bank Transfer / Gateway Deposit Funding Requests with treasury approval workflow
  - 5% Referral Bonus Program with personal `VTX-XXXXXX` codes, `?ref=` shareable links, and automatic commission payouts
  - Direct Naira Bank Withdrawal Requests with Nigerian bank selection and saved NUBAN profile pre-fill
  - KYC Identity Verification submission & status tracking
  - In-App Notification Center & Investor Support Ticket Desk
- **Admin Operations Back-Office:**
  - Restricted to the verified administrator account
  - Executive KPIs (investors, active AUM, pending deposits/withdrawals, KYC queue, open tickets)
  - Investor monitoring directory with direct treasury credit
  - Approve/Decline Deposit requests & Mark Paid / Decline & Refund Withdrawals
  - Weekly cycle return distribution across active packages
  - KYC review queue, Support Ticket replies, and Package activation toggles

## Local Development

```bash
npm install
npm run build
npm start
```

## Security Rules

Firestore security rules live in `firestore.rules` (enforcing strict per-user read isolation, server-authoritative financial ledgers, and validated investor profiles). Lint with:

```bash
npm run lint:rules
```
