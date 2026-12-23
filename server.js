import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({ projectId: firebaseConfig.projectId });

const adminAuth = getAuth(adminApp);
const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const ADMIN_EMAIL = 'savde388@gmail.com';
const REFERRAL_BONUS_RATE = 0.05; // 5% referral bonus on referred investor's first package

const DEFAULT_PACKAGES = [
  {
    id: 'starter',
    slug: 'starter',
    name: 'Starter Package',
    minAmount: 15000,
    maxAmount: 29999,
    durationDays: 30,
    estMonthlyRateMin: 6,
    estMonthlyRateMax: 9,
    payoutFrequency: 'Weekly Distributions (4 Cycles)',
    badge: 'Entry Tier',
    description:
      'Designed for first-time digital asset investors exploring structured cryptocurrency and FX market exposure.',
    features: [
      'Entry starting at ₦15,000',
      'Weekly portfolio cycle reporting',
      '5% referral bonus eligibility',
      '24/7 investor support desk',
    ],
    sortOrder: 1,
    active: true,
  },
  {
    id: 'basic',
    slug: 'basic',
    name: 'Basic Package',
    minAmount: 30000,
    maxAmount: 46999,
    durationDays: 30,
    estMonthlyRateMin: 8,
    estMonthlyRateMax: 11,
    payoutFrequency: 'Weekly Distributions (4 Cycles)',
    badge: 'Popular Start',
    description:
      'Balanced multi-asset crypto and liquidity allocation built for steady portfolio participation.',
    features: [
      'Entry starting at ₦30,000',
      'Weekly cycle reporting & payouts',
      'Market research briefing access',
      'Direct bank withdrawal processing',
    ],
    sortOrder: 2,
    active: true,
  },
  {
    id: 'growth',
    slug: 'growth',
    name: 'Growth Package',
    minAmount: 47000,
    maxAmount: 99999,
    durationDays: 60,
    estMonthlyRateMin: 10,
    estMonthlyRateMax: 14,
    payoutFrequency: 'Weekly Distributions (8 Cycles)',
    badge: 'Most Popular',
    description:
      'Active algorithmic & momentum strategy across major digital assets and global currency pairs.',
    features: [
      'Entry starting at ₦47,000',
      '60-day active portfolio horizon',
      'Priority withdrawal queue',
      'Weekly desk strategy briefings',
    ],
    sortOrder: 3,
    active: true,
  },
  {
    id: 'silver',
    slug: 'silver',
    name: 'Silver Package',
    minAmount: 100000,
    maxAmount: 499999,
    durationDays: 60,
    estMonthlyRateMin: 12,
    estMonthlyRateMax: 16,
    payoutFrequency: 'Weekly Distributions (8 Cycles)',
    badge: 'Strategic',
    description:
      'Expanded multi-market portfolio combining spot crypto liquidity, hedging, and tactical derivatives.',
    features: [
      'Entry starting at ₦100,000',
      'Diversified risk-managed allocation',
      'Dedicated account specialist',
      'Enhanced referral partner reporting',
    ],
    sortOrder: 4,
    active: true,
  },
  {
    id: 'gold',
    slug: 'gold',
    name: 'Gold Package',
    minAmount: 500000,
    maxAmount: 1499999,
    durationDays: 90,
    estMonthlyRateMin: 14,
    estMonthlyRateMax: 18,
    payoutFrequency: 'Weekly Distributions (12 Cycles)',
    badge: 'Executive',
    description:
      'Structured institutional-grade trading strategy with quarterly rebalancing and deep market coverage.',
    features: [
      'Entry starting at ₦500,000',
      '90-day active portfolio management',
      'Custom risk-exposure analytics',
      'Direct desk support channel',
    ],
    sortOrder: 5,
    active: true,
  },
  {
    id: 'platinum',
    slug: 'platinum',
    name: 'Platinum Package',
    minAmount: 1500000,
    maxAmount: 2000000,
    durationDays: 90,
    estMonthlyRateMin: 15,
    estMonthlyRateMax: 20,
    payoutFrequency: 'Weekly Distributions (12 Cycles)',
    badge: 'Private Wealth',
    description:
      'Flagship Vantex Capital tier for high-conviction investors up to ₦2,000,000 per allocation.',
    features: [
      'Allocations up to ₦2,000,000',
      'Bespoke New Zealand desk briefings',
      'Zero platform withdrawal fees',
      'VIP priority settlement',
    ],
    sortOrder: 6,
    active: true,
  },
];

// Cached live market ticker
let marketCache = { updatedAt: 0, source: 'indicative', items: [] };
const FALLBACK_MARKETS = [
  { symbol: 'BTC/USD', name: 'Bitcoin', price: 96420, change24h: 2.14, currency: 'USD' },
  { symbol: 'ETH/USD', name: 'Ethereum', price: 3415, change24h: 1.62, currency: 'USD' },
  { symbol: 'SOL/USD', name: 'Solana', price: 198.4, change24h: 3.48, currency: 'USD' },
  { symbol: 'BNB/USD', name: 'BNB', price: 684.2, change24h: 0.91, currency: 'USD' },
  { symbol: 'XRP/USD', name: 'XRP', price: 2.31, change24h: 1.85, currency: 'USD' },
  { symbol: 'USDT/NGN', name: 'Tether NGN', price: 1585, change24h: 0.12, currency: 'NGN' },
];

async function fetchLiveMarkets() {
  const now = Date.now();
  if (marketCache.items.length > 0 && now - marketCache.updatedAt < 60000) {
    return marketCache;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url =
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,tether&vs_currencies=usd,ngn&include_24hr_change=true';
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const items = [
      {
        symbol: 'BTC/USD',
        name: 'Bitcoin',
        price: data.bitcoin?.usd ?? 96420,
        change24h: Number((data.bitcoin?.usd_24h_change ?? 0).toFixed(2)),
        currency: 'USD',
      },
      {
        symbol: 'ETH/USD',
        name: 'Ethereum',
        price: data.ethereum?.usd ?? 3415,
        change24h: Number((data.ethereum?.usd_24h_change ?? 0).toFixed(2)),
        currency: 'USD',
      },
      {
        symbol: 'SOL/USD',
        name: 'Solana',
        price: data.solana?.usd ?? 198.4,
        change24h: Number((data.solana?.usd_24h_change ?? 0).toFixed(2)),
        currency: 'USD',
      },
      {
        symbol: 'BNB/USD',
        name: 'BNB',
        price: data.binancecoin?.usd ?? 684.2,
        change24h: Number((data.binancecoin?.usd_24h_change ?? 0).toFixed(2)),
        currency: 'USD',
      },
      {
        symbol: 'XRP/USD',
        name: 'XRP',
        price: data.ripple?.usd ?? 2.31,
        change24h: Number((data.ripple?.usd_24h_change ?? 0).toFixed(2)),
        currency: 'USD',
      },
      {
        symbol: 'USDT/NGN',
        name: 'Tether NGN',
        price: Math.round(data.tether?.ngn ?? 1585),
        change24h: Number((data.tether?.ngn_24h_change ?? 0).toFixed(2)),
        currency: 'NGN',
      },
    ];
    marketCache = { updatedAt: now, source: 'live', items };
    return marketCache;
  } catch {
    marketCache = {
      updatedAt: now,
      source: 'indicative',
      items: marketCache.items.length > 0 ? marketCache.items : FALLBACK_MARKETS,
    };
    return marketCache;
  }
}

async function seedPackagesIfNeeded() {
  try {
    const snap = await db.collection('packages').limit(1).get();
    if (!snap.empty) return;
    const batch = db.batch();
    for (const pkg of DEFAULT_PACKAGES) {
      const { id, ...data } = pkg;
      batch.set(db.collection('packages').doc(id), data);
    }
    await batch.commit();
    console.log('Seeded Vantex Capital investment packages.');
  } catch (err) {
    console.warn('Package seed skipped or deferred:', err?.message || err);
  }
}

function generateReferralCode(uid) {
  const hash = crypto.createHash('sha256').update(uid).digest('hex').toUpperCase();
  return `VTX-${hash.slice(0, 6)}`;
}

function makeRef(prefix) {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-4)}${rand}`;
}

function maskEmail(email, fallbackName) {
  if (fallbackName && fallbackName.trim().length >= 2) {
    const parts = fallbackName.trim().split(/\s+/);
    if (parts.length > 1) return `${parts[0]} ${parts[1][0]}.`;
    return parts[0];
  }
  if (!email || !email.includes('@')) return 'Investor';
  const [local, domain] = email.split('@');
  return `${local.slice(0, 2)}***@${domain}`;
}

function isAdminUser(decoded) {
  return (
    Boolean(decoded?.email) &&
    decoded.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    decoded.email_verified === true
  );
}

async function createNotification(ownerId, title, message, category) {
  try {
    await db.collection('notifications').add({
      ownerId,
      title: String(title).slice(0, 120),
      message: String(message).slice(0, 320),
      category: String(category || 'general').slice(0, 32),
      read: false,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Notification write warning:', err?.message || err);
  }
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication token required.' });
    }
    const idToken = authHeader.slice(7).trim();
    const decoded = await adminAuth.verifyIdToken(idToken);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('Auth verification failed:', err?.message || err);
    return res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
  }
}

async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (!isAdminUser(req.user)) {
      return res.status(403).json({ error: 'Operations administrator privileges required.' });
    }
    next();
  });
}

const app = express();
app.use(express.json({ limit: '150kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'vantex-capital' });
});

app.get('/api/markets', async (_req, res) => {
  const data = await fetchLiveMarkets();
  res.json(data);
});

app.get('/api/packages', async (_req, res) => {
  try {
    await seedPackagesIfNeeded();
    const snap = await db.collection('packages').get();
    const items = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((p) => p.active !== false)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    return res.json({ packages: items });
  } catch (err) {
    console.error('Load packages error:', err);
    return res.status(500).json({ error: 'Unable to load investment packages.' });
  }
});

// ========================
// INVESTOR ENDPOINTS
// ========================

app.post('/api/wallet/init', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const now = new Date().toISOString();
    const rawRefCode =
      typeof req.body?.referralCode === 'string'
        ? req.body.referralCode.trim().toUpperCase()
        : '';
    const walletRef = db.collection('wallets').doc(uid);

    const existing = await walletRef.get();
    if (existing.exists) {
      const data = existing.data();
      if (!data.ownerEmail && req.user.email) {
        await walletRef.update({
          ownerEmail: req.user.email,
          ownerName: req.user.name || data.ownerName || '',
          updatedAt: now,
        });
      }
      return res.json({
        wallet: existing.data(),
        isAdmin: isAdminUser(req.user),
      });
    }

    let referredByUid = '';
    let referredByCode = '';

    if (/^VTX-[A-Z0-9]{6,10}$/.test(rawRefCode)) {
      const refSnap = await db
        .collection('wallets')
        .where('referralCode', '==', rawRefCode)
        .limit(1)
        .get();
      if (!refSnap.empty && refSnap.docs[0].id !== uid) {
        referredByUid = refSnap.docs[0].id;
        referredByCode = rawRefCode;
      }
    }

    const referralCode = generateReferralCode(uid);
    const newWallet = {
      ownerId: uid,
      ownerName: req.user.name || '',
      ownerEmail: req.user.email || '',
      availableBalance: 0,
      totalInvested: 0,
      profitSummary: 0,
      referralBonusTotal: 0,
      referralCount: 0,
      withdrawalCount: 0,
      referralCode,
      referredByUid,
      referredByCode,
      referralBonusPaid: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.runTransaction(async (tx) => {
      const snap = await tx.get(walletRef);
      if (snap.exists) return;

      tx.set(walletRef, newWallet);

      if (referredByUid) {
        const referrerWalletRef = db.collection('wallets').doc(referredByUid);
        const referrerSnap = await tx.get(referrerWalletRef);
        if (referrerSnap.exists) {
          const prevCount = Number(referrerSnap.data()?.referralCount || 0);
          tx.update(referrerWalletRef, {
            referralCount: prevCount + 1,
            updatedAt: now,
          });
          const referralDocRef = db.collection('referrals').doc(`${referredByUid}_${uid}`);
          tx.set(referralDocRef, {
            referrerId: referredByUid,
            referredUserId: uid,
            referredLabel: maskEmail(req.user.email, req.user.name),
            referralCodeUsed: referredByCode,
            bonusRate: REFERRAL_BONUS_RATE,
            bonusAmount: 0,
            status: 'Pending Investment',
            createdAt: now,
            updatedAt: now,
          });
        }
      }
    });

    await createNotification(
      uid,
      'Welcome to Vantex Capital',
      `Your investor portfolio is active. Your unique referral code is ${referralCode}.`,
      'account'
    );

    if (referredByUid) {
      await createNotification(
        referredByUid,
        'New Referral Joined',
        `${maskEmail(req.user.email, req.user.name)} registered using your code ${referredByCode}. You will receive a 5% bonus upon their first package activation.`,
        'referral'
      );
    }

    const created = await walletRef.get();
    return res.json({
      wallet: created.data(),
      isAdmin: isAdminUser(req.user),
    });
  } catch (err) {
    console.error('Wallet init error:', err);
    return res.status(500).json({ error: 'Unable to initialize investor wallet.' });
  }
});

// Real Deposit Funding Request (Bank Transfer / Payment Proof -> Pending Admin Approval)
app.post('/api/deposits', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const amount = Math.round(Number(req.body?.amount));
    const senderBank = typeof req.body?.senderBank === 'string' ? req.body.senderBank.trim() : '';
    const senderName = typeof req.body?.senderName === 'string' ? req.body.senderName.trim() : '';
    const paymentReference =
      typeof req.body?.paymentReference === 'string' ? req.body.paymentReference.trim() : '';
    const paymentMethod =
      req.body?.paymentMethod === 'Card / Gateway' ? 'Card / Gateway' : 'Bank Transfer';

    if (!Number.isFinite(amount) || amount < 5000 || amount > 10000000) {
      return res
        .status(400)
        .json({ error: 'Funding amount must be between ₦5,000 and ₦10,000,000.' });
    }
    if (!senderBank || senderBank.length > 100) {
      return res.status(400).json({ error: 'Please specify the originating bank.' });
    }
    if (!senderName || senderName.length > 120) {
      return res.status(400).json({ error: 'Please provide the sender account name.' });
    }
    if (!paymentReference || paymentReference.length < 4 || paymentReference.length > 100) {
      return res
        .status(400)
        .json({ error: 'Please enter a valid bank transfer / payment reference (4+ characters).' });
    }

    const now = new Date().toISOString();
    const reference = makeRef('DEP');
    const depositRef = db.collection('deposits').doc();
    const txRef = db.collection('transactions').doc();

    const batch = db.batch();
    batch.set(depositRef, {
      ownerId: uid,
      investorName: req.user.name || senderName,
      investorEmail: req.user.email || '',
      reference,
      transactionId: txRef.id,
      amount,
      paymentMethod,
      senderBank,
      senderName,
      paymentReference,
      status: 'Pending',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    });
    batch.set(txRef, {
      ownerId: uid,
      reference,
      type: 'deposit',
      amount,
      status: 'Pending',
      description: `${paymentMethod} funding from ${senderBank} (Ref: ${paymentReference}) — awaiting settlement verification`,
      createdAt: now,
    });
    await batch.commit();

    await createNotification(
      uid,
      'Deposit Submitted for Verification',
      `Your ₦${amount.toLocaleString()} funding request (${reference}) has been received and is pending treasury confirmation.`,
      'deposit'
    );

    return res.json({ success: true, depositId: depositRef.id, reference, amount });
  } catch (err) {
    console.error('Deposit submit error:', err);
    return res.status(500).json({ error: 'Unable to submit funding request.' });
  }
});

app.post('/api/referrals/apply', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const rawCode =
      typeof req.body?.referralCode === 'string'
        ? req.body.referralCode.trim().toUpperCase()
        : '';
    if (!/^VTX-[A-Z0-9]{6,10}$/.test(rawCode)) {
      return res
        .status(400)
        .json({ error: 'Enter a valid Vantex referral code (e.g., VTX-A1B2C3).' });
    }

    const refSnap = await db
      .collection('wallets')
      .where('referralCode', '==', rawCode)
      .limit(1)
      .get();

    if (refSnap.empty) {
      return res.status(404).json({ error: 'Referral code not found. Check the code and try again.' });
    }

    const referrerUid = refSnap.docs[0].id;
    if (referrerUid === uid) {
      return res.status(400).json({ error: 'You cannot apply your own referral code.' });
    }

    const now = new Date().toISOString();
    const walletRef = db.collection('wallets').doc(uid);
    const referrerWalletRef = db.collection('wallets').doc(referrerUid);

    await db.runTransaction(async (tx) => {
      const [walletDoc, referrerDoc] = await Promise.all([
        tx.get(walletRef),
        tx.get(referrerWalletRef),
      ]);

      if (!walletDoc.exists) throw new Error('WALLET_NOT_FOUND');
      if (!referrerDoc.exists) throw new Error('REFERRER_NOT_FOUND');
      if (walletDoc.data().referredByUid) throw new Error('ALREADY_REFERRED');

      tx.update(walletRef, {
        referredByUid: referrerUid,
        referredByCode: rawCode,
        updatedAt: now,
      });

      const prevCount = Number(referrerDoc.data()?.referralCount || 0);
      tx.update(referrerWalletRef, {
        referralCount: prevCount + 1,
        updatedAt: now,
      });

      const referralDocRef = db.collection('referrals').doc(`${referrerUid}_${uid}`);
      tx.set(referralDocRef, {
        referrerId: referrerUid,
        referredUserId: uid,
        referredLabel: maskEmail(req.user.email, req.user.name),
        referralCodeUsed: rawCode,
        bonusRate: REFERRAL_BONUS_RATE,
        bonusAmount: 0,
        status: 'Pending Investment',
        createdAt: now,
        updatedAt: now,
      });
    });

    await createNotification(
      referrerUid,
      'New Referral Linked',
      `${maskEmail(req.user.email, req.user.name)} linked your code ${rawCode}.`,
      'referral'
    );

    return res.json({
      success: true,
      message:
        'Referral code linked! Your referrer will earn a 5% bonus when you activate your first package.',
    });
  } catch (err) {
    if (err.message === 'ALREADY_REFERRED') {
      return res.status(409).json({ error: 'A referral code has already been applied to your account.' });
    }
    console.error('Apply referral error:', err);
    return res.status(500).json({ error: 'Unable to apply referral code right now.' });
  }
});

app.post('/api/investments', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const packageId = typeof req.body?.packageId === 'string' ? req.body.packageId.trim() : '';
    const amount = Math.round(Number(req.body?.amount));

    if (!packageId || !/^[a-z0-9-]+$/.test(packageId)) {
      return res.status(400).json({ error: 'Invalid investment package.' });
    }

    const pkgDoc = await db.collection('packages').doc(packageId).get();
    if (!pkgDoc.exists || pkgDoc.data()?.active === false) {
      return res.status(404).json({ error: 'Selected investment package is currently unavailable.' });
    }
    const pkg = pkgDoc.data();
    if (!Number.isFinite(amount) || amount < pkg.minAmount || amount > pkg.maxAmount) {
      return res.status(400).json({
        error: `Amount for ${pkg.name} must be between ₦${pkg.minAmount.toLocaleString()} and ₦${pkg.maxAmount.toLocaleString()}.`,
      });
    }

    const now = new Date().toISOString();
    const walletRef = db.collection('wallets').doc(uid);
    const invRef = db.collection('investments').doc();
    const invTxRef = db.collection('transactions').doc();
    const reference = makeRef('INV');

    const avgRate = Number(((pkg.estMonthlyRateMin + pkg.estMonthlyRateMax) / 2).toFixed(2));
    const totalCycles = Math.max(4, Math.round(pkg.durationDays / 7.5));

    let bonusAwarded = 0;
    let referrerNotifUid = '';

    await db.runTransaction(async (tx) => {
      const walletDoc = await tx.get(walletRef);
      if (!walletDoc.exists) throw new Error('WALLET_NOT_FOUND');
      const w = walletDoc.data();
      const available = Number(w.availableBalance || 0);
      if (available < amount) throw new Error('INSUFFICIENT_BALANCE');

      let referrerDoc = null;
      let referrerWalletRef = null;
      let referralDocRef = null;

      if (w.referredByUid && !w.referralBonusPaid) {
        referrerWalletRef = db.collection('wallets').doc(w.referredByUid);
        referralDocRef = db.collection('referrals').doc(`${w.referredByUid}_${uid}`);
        referrerDoc = await tx.get(referrerWalletRef);
      }

      const walletUpdate = {
        availableBalance: available - amount,
        totalInvested: Number(w.totalInvested || 0) + amount,
        updatedAt: now,
      };

      if (referrerDoc && referrerDoc.exists) {
        bonusAwarded = Math.round(amount * REFERRAL_BONUS_RATE);
        referrerNotifUid = w.referredByUid;
        walletUpdate.referralBonusPaid = true;

        const rData = referrerDoc.data();
        tx.update(referrerWalletRef, {
          availableBalance: Number(rData.availableBalance || 0) + bonusAwarded,
          referralBonusTotal: Number(rData.referralBonusTotal || 0) + bonusAwarded,
          profitSummary: Number(rData.profitSummary || 0) + bonusAwarded,
          updatedAt: now,
        });

        tx.set(
          referralDocRef,
          {
            referrerId: w.referredByUid,
            referredUserId: uid,
            referredLabel: maskEmail(req.user.email, req.user.name),
            referralCodeUsed: w.referredByCode || '',
            bonusRate: REFERRAL_BONUS_RATE,
            bonusAmount: bonusAwarded,
            status: 'Paid',
            updatedAt: now,
          },
          { merge: true }
        );

        const refBonusTx = db.collection('transactions').doc();
        tx.set(refBonusTx, {
          ownerId: w.referredByUid,
          reference: makeRef('REF'),
          type: 'referral_bonus',
          amount: bonusAwarded,
          status: 'Completed',
          description: `5% referral bonus from ${maskEmail(req.user.email, req.user.name)} (${pkg.name})`,
          createdAt: now,
        });
      }

      tx.update(walletRef, walletUpdate);

      tx.set(invRef, {
        ownerId: uid,
        investorName: req.user.name || '',
        investorEmail: req.user.email || '',
        packageId,
        packageName: pkg.name,
        amount,
        estMonthlyRate: avgRate,
        accruedReturn: 0,
        durationDays: pkg.durationDays,
        cyclesPaid: 0,
        totalCycles,
        status: 'Active',
        createdAt: now,
        updatedAt: now,
      });

      tx.set(invTxRef, {
        ownerId: uid,
        reference,
        type: 'investment',
        amount,
        status: 'Completed',
        description: `Activated ${pkg.name} (${pkg.durationDays}-day cycle)`,
        createdAt: now,
      });
    });

    await createNotification(
      uid,
      `${pkg.name} Activated`,
      `Your allocation of ₦${amount.toLocaleString()} (${reference}) is now active on the trading desk.`,
      'investment'
    );

    if (referrerNotifUid && bonusAwarded > 0) {
      await createNotification(
        referrerNotifUid,
        '5% Referral Bonus Credited!',
        `You earned ₦${bonusAwarded.toLocaleString()} referral bonus from ${maskEmail(req.user.email, req.user.name)}'s ${pkg.name}.`,
        'referral'
      );
    }

    return res.json({
      success: true,
      investmentId: invRef.id,
      reference,
      referralBonusTriggered: bonusAwarded,
    });
  } catch (err) {
    if (err.message === 'INSUFFICIENT_BALANCE') {
      return res
        .status(400)
        .json({ error: 'Insufficient available balance. Please fund your wallet first.' });
    }
    console.error('Investment creation error:', err);
    return res.status(500).json({ error: 'Unable to activate investment package.' });
  }
});

app.post('/api/withdrawals', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const amount = Math.round(Number(req.body?.amount));
    const bankName = typeof req.body?.bankName === 'string' ? req.body.bankName.trim() : '';
    const accountName = typeof req.body?.accountName === 'string' ? req.body.accountName.trim() : '';
    const accountNumber =
      typeof req.body?.accountNumber === 'string' ? req.body.accountNumber.trim() : '';

    if (!Number.isFinite(amount) || amount < 5000) {
      return res.status(400).json({ error: 'Minimum withdrawal amount is ₦5,000.' });
    }
    if (!bankName || bankName.length > 100) {
      return res.status(400).json({ error: 'Please provide a valid bank name.' });
    }
    if (!accountName || accountName.length > 120) {
      return res.status(400).json({ error: 'Please provide the account holder name.' });
    }
    if (!/^[0-9]{10,16}$/.test(accountNumber)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit bank account number.' });
    }

    const now = new Date().toISOString();
    const walletRef = db.collection('wallets').doc(uid);
    const withdrawalRef = db.collection('withdrawals').doc();
    const txRef = db.collection('transactions').doc();
    const reference = makeRef('WDR');

    await db.runTransaction(async (tx) => {
      const walletDoc = await tx.get(walletRef);
      if (!walletDoc.exists) throw new Error('WALLET_NOT_FOUND');
      const w = walletDoc.data();
      const available = Number(w.availableBalance || 0);
      if (available < amount) throw new Error('INSUFFICIENT_BALANCE');

      tx.update(walletRef, {
        availableBalance: available - amount,
        withdrawalCount: Number(w.withdrawalCount || 0) + 1,
        updatedAt: now,
      });

      tx.set(withdrawalRef, {
        ownerId: uid,
        investorName: req.user.name || accountName,
        investorEmail: req.user.email || '',
        reference,
        transactionId: txRef.id,
        amount,
        bankName,
        accountName,
        accountNumber,
        status: 'Processing',
        adminNote: '',
        createdAt: now,
        updatedAt: now,
      });

      tx.set(txRef, {
        ownerId: uid,
        reference,
        type: 'withdrawal',
        amount,
        status: 'Processing',
        description: `Bank payout request to ${bankName} (${accountNumber.slice(-4).padStart(accountNumber.length, '*')})`,
        createdAt: now,
      });
    });

    await createNotification(
      uid,
      'Withdrawal Request Submitted',
      `Your ₦${amount.toLocaleString()} payout request (${reference}) to ${bankName} is now processing.`,
      'withdrawal'
    );

    return res.json({ success: true, reference, amount });
  } catch (err) {
    if (err.message === 'INSUFFICIENT_BALANCE') {
      return res.status(400).json({ error: 'Withdrawal amount exceeds your available balance.' });
    }
    console.error('Withdrawal error:', err);
    return res.status(500).json({ error: 'Unable to submit withdrawal request.' });
  }
});

// KYC Verification submission
app.post('/api/kyc/submit', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const idType = typeof req.body?.idType === 'string' ? req.body.idType.trim() : '';
    const idNumber = typeof req.body?.idNumber === 'string' ? req.body.idNumber.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : 'Nigeria';
    const dateOfBirth =
      typeof req.body?.dateOfBirth === 'string' ? req.body.dateOfBirth.trim() : '';

    const ALLOWED_TYPES = ['National ID (NIN)', 'International Passport', "Driver's License", "Voter's Card"];
    if (!ALLOWED_TYPES.includes(idType)) {
      return res.status(400).json({ error: 'Please select a valid government ID type.' });
    }
    if (!fullName || fullName.length < 2 || fullName.length > 120) {
      return res.status(400).json({ error: 'Full legal name is required.' });
    }
    if (!idNumber || idNumber.length < 5 || idNumber.length > 60) {
      return res.status(400).json({ error: 'Please enter a valid identification number.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
      return res.status(400).json({ error: 'Please enter a valid date of birth.' });
    }

    const kycRef = db.collection('kyc_verifications').doc(uid);
    const existing = await kycRef.get();
    if (existing.exists && existing.data()?.status === 'Verified') {
      return res.status(409).json({ error: 'Your identity is already verified.' });
    }

    const now = new Date().toISOString();
    await kycRef.set({
      ownerId: uid,
      fullName,
      email: req.user.email || '',
      idType,
      idNumber,
      country: country.slice(0, 80),
      dateOfBirth,
      status: 'Pending',
      reviewNote: '',
      submittedAt: now,
      updatedAt: now,
    });

    await createNotification(
      uid,
      'KYC Verification Submitted',
      `Your ${idType} verification has been received and is pending compliance review.`,
      'kyc'
    );

    return res.json({ success: true, status: 'Pending' });
  } catch (err) {
    console.error('KYC submit error:', err);
    return res.status(500).json({ error: 'Unable to submit KYC verification.' });
  }
});

// Mark notifications as read
app.post('/api/notifications/read', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const snap = await db
      .collection('notifications')
      .where('ownerId', '==', uid)
      .where('read', '==', false)
      .limit(50)
      .get();

    if (!snap.empty) {
      const batch = db.batch();
      snap.docs.forEach((docSnap) => {
        batch.update(docSnap.ref, { read: true });
      });
      await batch.commit();
    }
    return res.json({ success: true, markedCount: snap.size });
  } catch (err) {
    console.error('Notifications read error:', err);
    return res.status(500).json({ error: 'Unable to update notifications.' });
  }
});

// Investor Support Tickets
app.post('/api/support', requireAuth, async (req, res) => {
  try {
    const uid = req.user.uid;
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'General';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!subject || subject.length < 3 || subject.length > 140) {
      return res.status(400).json({ error: 'Please provide a clear ticket subject.' });
    }
    if (!message || message.length < 10 || message.length > 1500) {
      return res.status(400).json({ error: 'Please describe your inquiry (at least 10 characters).' });
    }

    const now = new Date().toISOString();
    const ticketRef = makeRef('TKT');
    const docRef = db.collection('support_tickets').doc();
    await docRef.set({
      ownerId: uid,
      investorName: req.user.name || 'Investor',
      investorEmail: req.user.email || '',
      ticketRef,
      category: category.slice(0, 40),
      subject,
      message,
      status: 'Open',
      adminReply: '',
      createdAt: now,
      updatedAt: now,
    });

    await createNotification(
      uid,
      `Support Ticket Opened (${ticketRef})`,
      `Our investor relations team has received "${subject}" and will respond shortly.`,
      'support'
    );

    return res.json({ success: true, ticketRef });
  } catch (err) {
    console.error('Support ticket error:', err);
    return res.status(500).json({ error: 'Unable to open support ticket.' });
  }
});

// ========================
// ADMIN OPERATIONS BACK-OFFICE
// ========================

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const [
      walletsSnap,
      investorsSnap,
      kycSnap,
      depositsSnap,
      investmentsSnap,
      withdrawalsSnap,
      referralsSnap,
      ticketsSnap,
      packagesSnap,
    ] = await Promise.all([
      db.collection('wallets').get(),
      db.collection('investors').get(),
      db.collection('kyc_verifications').get(),
      db.collection('deposits').get(),
      db.collection('investments').get(),
      db.collection('withdrawals').get(),
      db.collection('referrals').get(),
      db.collection('support_tickets').get(),
      db.collection('packages').get(),
    ]);

    const profileMap = new Map();
    investorsSnap.docs.forEach((d) => profileMap.set(d.id, d.data()));

    const kycMap = new Map();
    kycSnap.docs.forEach((d) => kycMap.set(d.id, d.data()));

    const investors = walletsSnap.docs
      .map((d) => {
        const w = d.data();
        const p = profileMap.get(d.id) || {};
        const k = kycMap.get(d.id) || null;
        return {
          uid: d.id,
          fullName: p.fullName || w.ownerName || 'Investor',
          email: p.email || w.ownerEmail || '',
          phone: p.phone || '',
          country: p.country || 'Nigeria',
          bankName: p.bankName || '',
          accountName: p.accountName || '',
          accountNumber: p.accountNumber || '',
          availableBalance: Number(w.availableBalance || 0),
          totalInvested: Number(w.totalInvested || 0),
          profitSummary: Number(w.profitSummary || 0),
          referralBonusTotal: Number(w.referralBonusTotal || 0),
          referralCount: Number(w.referralCount || 0),
          referralCode: w.referralCode || '',
          referredByCode: w.referredByCode || '',
          kycStatus: k?.status || 'Unverified',
          createdAt: w.createdAt || p.createdAt || '',
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const deposits = depositsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const investments = investmentsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const withdrawals = withdrawalsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const kycSubmissions = kycSnap.docs
      .map((d) => ({ uid: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.updatedAt || b.submittedAt).getTime() - new Date(a.updatedAt || a.submittedAt).getTime());

    const referrals = referralsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const supportTickets = ticketsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const packages = packagesSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

    const summary = {
      totalInvestors: investors.length,
      totalAvailableBalances: investors.reduce((s, i) => s + i.availableBalance, 0),
      totalActiveInvested: investors.reduce((s, i) => s + i.totalInvested, 0),
      totalProfitsDistributed: investors.reduce((s, i) => s + i.profitSummary, 0),
      totalReferralBonuses: investors.reduce((s, i) => s + i.referralBonusTotal, 0),
      pendingDepositsCount: deposits.filter((d) => d.status === 'Pending').length,
      pendingDepositsAmount: deposits
        .filter((d) => d.status === 'Pending')
        .reduce((s, d) => s + Number(d.amount || 0), 0),
      pendingWithdrawalsCount: withdrawals.filter((w) => w.status === 'Processing').length,
      pendingWithdrawalsAmount: withdrawals
        .filter((w) => w.status === 'Processing')
        .reduce((s, w) => s + Number(w.amount || 0), 0),
      pendingKycCount: kycSubmissions.filter((k) => k.status === 'Pending').length,
      openTicketsCount: supportTickets.filter((t) => t.status === 'Open').length,
    };

    return res.json({
      summary,
      investors,
      deposits,
      investments,
      withdrawals,
      kycSubmissions,
      referrals,
      supportTickets,
      packages,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ error: 'Unable to load operations overview.' });
  }
});

// Admin Approve / Decline Deposit
app.post('/api/admin/deposits/:id', requireAdmin, async (req, res) => {
  try {
    const depositId = req.params.id;
    const action = req.body?.action;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    if (action !== 'approve' && action !== 'decline') {
      return res.status(400).json({ error: 'Action must be approve or decline.' });
    }

    const now = new Date().toISOString();
    const depRef = db.collection('deposits').doc(depositId);
    let targetUid = '';
    let depAmount = 0;
    let depRefCode = '';

    await db.runTransaction(async (tx) => {
      const depDoc = await tx.get(depRef);
      if (!depDoc.exists) throw new Error('NOT_FOUND');
      const dep = depDoc.data();
      if (dep.status !== 'Pending') throw new Error('ALREADY_PROCESSED');

      targetUid = dep.ownerId;
      depAmount = Number(dep.amount || 0);
      depRefCode = dep.reference;

      const walletRef = db.collection('wallets').doc(targetUid);
      const walletDoc = await tx.get(walletRef);

      if (action === 'approve') {
        if (walletDoc.exists) {
          tx.update(walletRef, {
            availableBalance: Number(walletDoc.data()?.availableBalance || 0) + depAmount,
            updatedAt: now,
          });
        }
        tx.update(depRef, {
          status: 'Approved',
          adminNote: note || 'Verified and credited by treasury desk.',
          updatedAt: now,
        });
        if (dep.transactionId) {
          tx.update(db.collection('transactions').doc(dep.transactionId), {
            status: 'Completed',
            description: `${dep.paymentMethod} deposit verified & credited (Ref: ${dep.paymentReference})`,
          });
        }
      } else {
        tx.update(depRef, {
          status: 'Declined',
          adminNote: note || 'Transfer reference could not be verified.',
          updatedAt: now,
        });
        if (dep.transactionId) {
          tx.update(db.collection('transactions').doc(dep.transactionId), {
            status: 'Declined',
            description: `Deposit declined: ${note || 'Transfer could not be verified'}`,
          });
        }
      }
    });

    await createNotification(
      targetUid,
      action === 'approve' ? 'Deposit Approved & Credited' : 'Deposit Request Declined',
      action === 'approve'
        ? `₦${depAmount.toLocaleString()} (${depRefCode}) has been verified and credited to your Available Balance.`
        : `Your ₦${depAmount.toLocaleString()} deposit (${depRefCode}) was declined. ${note || 'Please contact support.'}`,
      'deposit'
    );

    return res.json({ success: true });
  } catch (err) {
    if (err.message === 'NOT_FOUND') return res.status(404).json({ error: 'Deposit not found.' });
    if (err.message === 'ALREADY_PROCESSED')
      return res.status(409).json({ error: 'Deposit request was already processed.' });
    console.error('Admin deposit action error:', err);
    return res.status(500).json({ error: 'Unable to update deposit.' });
  }
});

// Admin Direct Wallet Credit (Treasury Adjustment)
app.post('/api/admin/investors/:uid/credit', requireAdmin, async (req, res) => {
  try {
    const targetUid = req.params.uid;
    const amount = Math.round(Number(req.body?.amount));
    const reason =
      typeof req.body?.reason === 'string' && req.body.reason.trim()
        ? req.body.reason.trim().slice(0, 180)
        : 'Direct treasury settlement credit';

    if (!Number.isFinite(amount) || amount < 1000 || amount > 10000000) {
      return res.status(400).json({ error: 'Credit amount must be between ₦1,000 and ₦10,000,000.' });
    }

    const now = new Date().toISOString();
    const walletRef = db.collection('wallets').doc(targetUid);
    const txRef = db.collection('transactions').doc();
    const reference = makeRef('TRS');

    await db.runTransaction(async (tx) => {
      const wDoc = await tx.get(walletRef);
      if (!wDoc.exists) throw new Error('NOT_FOUND');
      tx.update(walletRef, {
        availableBalance: Number(wDoc.data()?.availableBalance || 0) + amount,
        updatedAt: now,
      });
      tx.set(txRef, {
        ownerId: targetUid,
        reference,
        type: 'deposit',
        amount,
        status: 'Completed',
        description: reason,
        createdAt: now,
      });
    });

    await createNotification(
      targetUid,
      'Treasury Credit Received',
      `₦${amount.toLocaleString()} (${reference}) has been credited to your Available Balance: ${reason}`,
      'deposit'
    );

    return res.json({ success: true, reference });
  } catch (err) {
    if (err.message === 'NOT_FOUND') return res.status(404).json({ error: 'Investor wallet not found.' });
    console.error('Admin direct credit error:', err);
    return res.status(500).json({ error: 'Unable to credit wallet.' });
  }
});

// Admin Approve / Decline Withdrawal (auto-refunds balance on decline)
app.post('/api/admin/withdrawals/:id', requireAdmin, async (req, res) => {
  try {
    const withdrawalId = req.params.id;
    const action = req.body?.action;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    if (action !== 'approve' && action !== 'decline') {
      return res.status(400).json({ error: 'Action must be approve or decline.' });
    }

    const now = new Date().toISOString();
    const wdrRef = db.collection('withdrawals').doc(withdrawalId);
    let targetUid = '';
    let wdrAmount = 0;
    let wdrRefCode = '';

    await db.runTransaction(async (tx) => {
      const wdrDoc = await tx.get(wdrRef);
      if (!wdrDoc.exists) throw new Error('NOT_FOUND');
      const wdr = wdrDoc.data();
      if (wdr.status !== 'Processing' && wdr.status !== 'Pending') {
        throw new Error('ALREADY_PROCESSED');
      }

      targetUid = wdr.ownerId;
      wdrAmount = Number(wdr.amount || 0);
      wdrRefCode = wdr.reference;

      const walletRef = db.collection('wallets').doc(targetUid);
      const walletDoc = await tx.get(walletRef);

      if (action === 'approve') {
        tx.update(wdrRef, {
          status: 'Completed',
          adminNote: note || 'Bank settlement completed by treasury desk.',
          updatedAt: now,
        });
        if (wdr.transactionId) {
          tx.update(db.collection('transactions').doc(wdr.transactionId), {
            status: 'Completed',
            description: `Bank payout completed to ${wdr.bankName} (${wdr.accountNumber.slice(-4).padStart(wdr.accountNumber.length, '*')})`,
          });
        }
      } else {
        if (walletDoc.exists) {
          tx.update(walletRef, {
            availableBalance: Number(walletDoc.data()?.availableBalance || 0) + wdrAmount,
            updatedAt: now,
          });
        }
        tx.update(wdrRef, {
          status: 'Declined',
          adminNote: note || 'Withdrawal declined; funds returned to available balance.',
          updatedAt: now,
        });
        if (wdr.transactionId) {
          tx.update(db.collection('transactions').doc(wdr.transactionId), {
            status: 'Declined',
            description: `Withdrawal declined & refunded to wallet: ${note || 'Review bank details'}`,
          });
        }
      }
    });

    await createNotification(
      targetUid,
      action === 'approve' ? 'Withdrawal Disbursed' : 'Withdrawal Declined & Refunded',
      action === 'approve'
        ? `Your ₦${wdrAmount.toLocaleString()} payout (${wdrRefCode}) has been marked Completed.`
        : `Your ₦${wdrAmount.toLocaleString()} withdrawal (${wdrRefCode}) was declined and refunded to your Available Balance. ${note}`,
      'withdrawal'
    );

    return res.json({ success: true });
  } catch (err) {
    if (err.message === 'NOT_FOUND') return res.status(404).json({ error: 'Withdrawal not found.' });
    if (err.message === 'ALREADY_PROCESSED')
      return res.status(409).json({ error: 'Withdrawal was already processed.' });
    console.error('Admin withdrawal action error:', err);
    return res.status(500).json({ error: 'Unable to update withdrawal.' });
  }
});

// Admin Distribute Weekly Cycle Return on an Active Investment
app.post('/api/admin/investments/:id/distribute', requireAdmin, async (req, res) => {
  try {
    const investmentId = req.params.id;
    const invRef = db.collection('investments').doc(investmentId);
    const now = new Date().toISOString();

    let targetUid = '';
    let payout = 0;
    let completed = false;
    let pkgName = '';
    let principal = 0;

    await db.runTransaction(async (tx) => {
      const invDoc = await tx.get(invRef);
      if (!invDoc.exists) throw new Error('NOT_FOUND');
      const inv = invDoc.data();
      if (inv.status !== 'Active' || inv.cyclesPaid >= inv.totalCycles) {
        throw new Error('ALREADY_COMPLETED');
      }

      targetUid = inv.ownerId;
      pkgName = inv.packageName;
      principal = Number(inv.amount || 0);

      const walletRef = db.collection('wallets').doc(targetUid);
      const walletDoc = await tx.get(walletRef);
      if (!walletDoc.exists) throw new Error('WALLET_NOT_FOUND');

      const weeklyRate = Number(inv.estMonthlyRate) / 100 / 4;
      payout = Math.max(100, Math.round(principal * weeklyRate));
      const nextCycles = Number(inv.cyclesPaid) + 1;
      completed = nextCycles >= Number(inv.totalCycles);

      const w = walletDoc.data();
      const principalReturn = completed ? principal : 0;

      tx.update(invRef, {
        cyclesPaid: nextCycles,
        accruedReturn: Number(inv.accruedReturn || 0) + payout,
        status: completed ? 'Completed' : 'Active',
        updatedAt: now,
      });

      tx.update(walletRef, {
        availableBalance: Number(w.availableBalance || 0) + payout + principalReturn,
        totalInvested: completed
          ? Math.max(0, Number(w.totalInvested || 0) - principal)
          : Number(w.totalInvested || 0),
        profitSummary: Number(w.profitSummary || 0) + payout,
        updatedAt: now,
      });

      const txDocRef = db.collection('transactions').doc();
      tx.set(txDocRef, {
        ownerId: targetUid,
        reference: makeRef('YLD'),
        type: 'profit_payout',
        amount: payout + principalReturn,
        status: 'Completed',
        description: completed
          ? `${pkgName} final cycle payout + ₦${principal.toLocaleString()} principal release`
          : `${pkgName} weekly distribution (Cycle ${nextCycles}/${inv.totalCycles})`,
        createdAt: now,
      });
    });

    await createNotification(
      targetUid,
      completed ? `${pkgName} Matured` : 'Weekly Return Credited',
      completed
        ? `Final payout of ₦${payout.toLocaleString()} plus ₦${principal.toLocaleString()} principal has been credited to your Available Balance.`
        : `Weekly distribution of ₦${payout.toLocaleString()} from ${pkgName} has been credited to your Available Balance.`,
      'payout'
    );

    return res.json({ success: true, payout, completed });
  } catch (err) {
    if (err.message === 'NOT_FOUND') return res.status(404).json({ error: 'Investment not found.' });
    if (err.message === 'ALREADY_COMPLETED')
      return res.status(400).json({ error: 'This investment has already completed all cycles.' });
    console.error('Admin distribute error:', err);
    return res.status(500).json({ error: 'Unable to distribute cycle payout.' });
  }
});

// Admin Review KYC
app.post('/api/admin/kyc/:uid', requireAdmin, async (req, res) => {
  try {
    const targetUid = req.params.uid;
    const action = req.body?.action;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    if (action !== 'approve' && action !== 'reject') {
      return res.status(400).json({ error: 'Action must be approve or reject.' });
    }
    const kycRef = db.collection('kyc_verifications').doc(targetUid);
    const docSnap = await kycRef.get();
    if (!docSnap.exists) return res.status(404).json({ error: 'KYC submission not found.' });

    const status = action === 'approve' ? 'Verified' : 'Rejected';
    await kycRef.update({
      status,
      reviewNote:
        note ||
        (action === 'approve'
          ? 'Identity verified by Vantex compliance.'
          : 'Document details could not be verified. Please resubmit.'),
      updatedAt: new Date().toISOString(),
    });

    await createNotification(
      targetUid,
      action === 'approve' ? 'KYC Verification Approved' : 'KYC Verification Requires Attention',
      action === 'approve'
        ? 'Your investor account is now Verified with full withdrawal privileges.'
        : `Your KYC submission was rejected. ${note || 'Please resubmit valid details.'}`,
      'kyc'
    );

    return res.json({ success: true, status });
  } catch (err) {
    console.error('Admin KYC review error:', err);
    return res.status(500).json({ error: 'Unable to update KYC status.' });
  }
});

// Admin Reply / Resolve Support Ticket
app.post('/api/admin/support/:id', requireAdmin, async (req, res) => {
  try {
    const ticketId = req.params.id;
    const reply = typeof req.body?.reply === 'string' ? req.body.reply.trim().slice(0, 1500) : '';
    const status = req.body?.status === 'Resolved' ? 'Resolved' : 'Answered';
    if (!reply) {
      return res.status(400).json({ error: 'Please enter a response message.' });
    }

    const ticketRef = db.collection('support_tickets').doc(ticketId);
    const snap = await ticketRef.get();
    if (!snap.exists) return res.status(404).json({ error: 'Support ticket not found.' });
    const ticket = snap.data();

    await ticketRef.update({
      adminReply: reply,
      status,
      updatedAt: new Date().toISOString(),
    });

    await createNotification(
      ticket.ownerId,
      `Support Reply (${ticket.ticketRef})`,
      `Vantex Support responded to "${ticket.subject}". Open Support Desk to read the reply.`,
      'support'
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('Admin support reply error:', err);
    return res.status(500).json({ error: 'Unable to reply to support ticket.' });
  }
});

// Admin Toggle / Update Package
app.post('/api/admin/packages/:id', requireAdmin, async (req, res) => {
  try {
    const packageId = req.params.id;
    const pkgRef = db.collection('packages').doc(packageId);
    const snap = await pkgRef.get();
    if (!snap.exists) return res.status(404).json({ error: 'Package not found.' });

    const updates = {};
    if (typeof req.body?.active === 'boolean') updates.active = req.body.active;
    if (Number.isFinite(Number(req.body?.minAmount)) && Number(req.body.minAmount) >= 5000) {
      updates.minAmount = Math.round(Number(req.body.minAmount));
    }
    if (Number.isFinite(Number(req.body?.maxAmount)) && Number(req.body.maxAmount) >= 10000) {
      updates.maxAmount = Math.round(Number(req.body.maxAmount));
    }

    await pkgRef.update(updates);
    return res.json({ success: true });
  } catch (err) {
    console.error('Admin package update error:', err);
    return res.status(500).json({ error: 'Unable to update package.' });
  }
});

const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

seedPackagesIfNeeded().finally(() => {
  app.listen(port, host, () => {
    console.log(`Vantex Capital server running at http://localhost:${port}`);
  });
});
