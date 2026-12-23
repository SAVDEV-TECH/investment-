import React from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  Unsubscribe,
  where,
} from 'firebase/firestore';
import { AlertCircle, CheckCircle2, ExternalLink, X } from 'lucide-react';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedWebview,
  OperationType,
  signInWithGoogle,
  signOutInvestor,
} from './firebase';
import { apiRequest } from './api';
import {
  ActiveInvestment,
  AppView,
  DashboardTab,
  DepositRecord,
  InvestmentPackage,
  InvestorProfile,
  KycRecord,
  MarketTickerItem,
  NotificationRecord,
  ReferralRecord,
  SupportTicketRecord,
  TransactionRecord,
  Wallet,
  WithdrawalRecord,
  formatNairaCompact,
} from './types';
import { MarketTicker } from './components/MarketTicker';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { PackagesPage } from './components/PackagesPage';
import { AboutPage } from './components/AboutPage';
import { DashboardView } from './components/DashboardView';
import { AdminConsoleView } from './components/AdminConsoleView';
import { InvestModal } from './components/InvestModal';
import { DepositModal } from './components/DepositModal';
import { OnboardingModal } from './components/OnboardingModal';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

const POPUP_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
]);

function pathToView(pathname: string): AppView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/packages') return 'packages';
  if (clean === '/about') return 'about';
  if (clean === '/dashboard' || clean === '/portal') return 'dashboard';
  if (clean === '/admin') return 'admin';
  return 'landing';
}

function viewToPath(view: AppView): string {
  switch (view) {
    case 'packages':
      return '/packages';
    case 'about':
      return '/about';
    case 'dashboard':
      return '/dashboard';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

export function App() {
  const [user, setUser] = React.useState<User | null>(null);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [signingIn, setSigningIn] = React.useState(false);
  const [showBrowserFallback, setShowBrowserFallback] = React.useState(false);
  const [view, setView] = React.useState<AppView>(() => pathToView(window.location.pathname));
  const [dashboardTab, setDashboardTab] = React.useState<DashboardTab>('overview');

  const [marketItems, setMarketItems] = React.useState<MarketTickerItem[]>([]);
  const [marketSource, setMarketSource] = React.useState('live');

  const [packages, setPackages] = React.useState<InvestmentPackage[]>([]);
  const [loadingPackages, setLoadingPackages] = React.useState(true);

  const [wallet, setWallet] = React.useState<Wallet | null>(null);
  const [profile, setProfile] = React.useState<InvestorProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = React.useState(false);
  const [onboardingDismissed, setOnboardingDismissed] = React.useState(false);
  const [kyc, setKyc] = React.useState<KycRecord | null>(null);
  const [deposits, setDeposits] = React.useState<DepositRecord[]>([]);
  const [investments, setInvestments] = React.useState<ActiveInvestment[]>([]);
  const [transactions, setTransactions] = React.useState<TransactionRecord[]>([]);
  const [withdrawals, setWithdrawals] = React.useState<WithdrawalRecord[]>([]);
  const [referrals, setReferrals] = React.useState<ReferralRecord[]>([]);
  const [notifications, setNotifications] = React.useState<NotificationRecord[]>([]);
  const [supportTickets, setSupportTickets] = React.useState<SupportTicketRecord[]>([]);

  const [selectedPackage, setSelectedPackage] = React.useState<InvestmentPackage | null>(null);
  const [depositModalOpen, setDepositModalOpen] = React.useState(false);
  const [toast, setToast] = React.useState<ToastState | null>(null);

  const [pendingRefCode] = React.useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = (params.get('ref') || '').trim().toUpperCase();
    return /^VTX-[A-Z0-9]{6,10}$/.test(ref) ? ref : '';
  });

  const navigate = React.useCallback((nextView: AppView) => {
    setView(nextView);
    const nextPath = viewToPath(nextView);
    const search = window.location.search;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', `${nextPath}${search}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  React.useEffect(() => {
    const onPopState = () => {
      setView(pathToView(window.location.pathname));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const notify = React.useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  }, []);

  const loadPackages = React.useCallback(() => {
    fetch('/api/packages')
      .then((res) => res.json())
      .then((data) => {
        setPackages(Array.isArray(data.packages) ? data.packages : []);
        setLoadingPackages(false);
      })
      .catch((err) => {
        console.error('Failed to load packages:', err);
        setLoadingPackages(false);
      });
  }, []);

  // Normalize 127.0.0.1 to localhost on load for Firebase Auth compatibility
  React.useEffect(() => {
    const url = new URL(window.location.href);
    if (url.hostname === '127.0.0.1') {
      url.hostname = 'localhost';
      window.location.replace(url.toString());
    }
    if (isEmbeddedWebview()) {
      setShowBrowserFallback(true);
    }
  }, []);

  // Load packages and live market ticker
  React.useEffect(() => {
    loadPackages();

    const loadMarkets = () => {
      fetch('/api/markets')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data.items)) {
            setMarketItems(data.items);
            setMarketSource(data.source || 'live');
          }
        })
        .catch(() => {
          // ignore transient market ticker errors
        });
    };

    loadMarkets();
    const interval = setInterval(loadMarkets, 60000);
    return () => clearInterval(interval);
  }, [loadPackages]);

  // Auth-gated private listeners
  React.useEffect(() => {
    let unsubs: Unsubscribe[] = [];

    const cleanup = () => {
      unsubs.forEach((fn) => fn());
      unsubs = [];
    };

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      cleanup();
      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        setWallet(null);
        setProfile(null);
        setProfileLoaded(false);
        setOnboardingDismissed(false);
        setKyc(null);
        setDeposits([]);
        setInvestments([]);
        setTransactions([]);
        setWithdrawals([]);
        setReferrals([]);
        setNotifications([]);
        setSupportTickets([]);
        return;
      }

      setProfileLoaded(false);

      apiRequest<{ wallet: Wallet; isAdmin?: boolean }>('/api/wallet/init', {
        method: 'POST',
        body: pendingRefCode ? { referralCode: pendingRefCode } : {},
      })
        .then((res) => {
          setIsAdmin(Boolean(res.isAdmin));
        })
        .catch((err) => {
          console.error('Wallet init failed:', err);
        });

      const uid = currentUser.uid;

      unsubs.push(
        onSnapshot(
          doc(db, 'wallets', uid),
          (snap) => setWallet(snap.exists() ? (snap.data() as Wallet) : null),
          (err) => handleFirestoreError(err, OperationType.GET, `wallets/${uid}`)
        )
      );

      unsubs.push(
        onSnapshot(
          doc(db, 'investors', uid),
          (snap) => {
            setProfile(snap.exists() ? (snap.data() as InvestorProfile) : null);
            setProfileLoaded(true);
          },
          (err) => handleFirestoreError(err, OperationType.GET, `investors/${uid}`)
        )
      );

      unsubs.push(
        onSnapshot(
          doc(db, 'kyc_verifications', uid),
          (snap) => setKyc(snap.exists() ? (snap.data() as KycRecord) : null),
          (err) => handleFirestoreError(err, OperationType.GET, `kyc_verifications/${uid}`)
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'deposits'), where('ownerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<DepositRecord, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setDeposits(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'deposits')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'investments'), where('ownerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<ActiveInvestment, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setInvestments(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'investments')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'transactions'), where('ownerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<TransactionRecord, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setTransactions(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'transactions')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'withdrawals'), where('ownerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<WithdrawalRecord, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setWithdrawals(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'withdrawals')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'referrals'), where('referrerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<ReferralRecord, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setReferrals(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'referrals')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'notifications'), where('ownerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setNotifications(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'support_tickets'), where('ownerId', '==', uid)),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicketRecord, 'id'>) }))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setSupportTickets(items);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'support_tickets')
        )
      );
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, [pendingRefCode]);

  const handleSignIn = React.useCallback(async () => {
    setSigningIn(true);
    try {
      const signedUser = await signInWithGoogle();
      if (signedUser) {
        notify('success', `Welcome to Vantex Capital, ${signedUser.displayName || 'Investor'}!`);
      }
      return signedUser;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (POPUP_FALLBACK_CODES.has(code)) {
        setShowBrowserFallback(true);
      }
      notify(
        'error',
        code === 'auth/unauthorized-domain'
          ? 'Sign-in domain is still propagating. Please reload in a moment or open in a new browser tab.'
          : err instanceof Error
            ? err.message
            : 'Unable to sign in with Google.'
      );
      return null;
    } finally {
      setSigningIn(false);
    }
  }, [notify]);

  const handleSignOut = async () => {
    await signOutInvestor();
    navigate('landing');
    notify('success', 'You have signed out.');
  };

  const handleSelectPackage = async (pkg: InvestmentPackage) => {
    if (!auth.currentUser) {
      const signed = await handleSignIn();
      if (!signed) return;
      navigate('dashboard');
    }
    setSelectedPackage(pkg);
  };

  const handleSubmitDeposit = async (payload: {
    amount: number;
    paymentMethod: 'Bank Transfer' | 'Card / Gateway';
    senderBank: string;
    senderName: string;
    paymentReference: string;
  }) => {
    const res = await apiRequest<{ reference: string; amount: number }>('/api/deposits', {
      method: 'POST',
      body: payload,
    });
    notify(
      'success',
      `Funding request for ${formatNairaCompact(res.amount)} (${res.reference}) submitted for treasury approval.`
    );
  };

  const handleConfirmInvest = async (packageId: string, amount: number) => {
    const res = await apiRequest<{ reference: string; referralBonusTriggered: number }>(
      '/api/investments',
      {
        method: 'POST',
        body: { packageId, amount },
      }
    );
    setDashboardTab('overview');
    navigate('dashboard');
    const bonusNote =
      res.referralBonusTriggered > 0
        ? ` Referrer earned ${formatNairaCompact(res.referralBonusTriggered)} bonus!`
        : '';
    notify('success', `Investment activated (${res.reference}).${bonusNote}`);
  };

  const handleSubmitWithdrawal = async (payload: {
    amount: number;
    bankName: string;
    accountName: string;
    accountNumber: string;
  }) => {
    const res = await apiRequest<{ reference: string; amount: number }>('/api/withdrawals', {
      method: 'POST',
      body: payload,
    });
    notify(
      'success',
      `Withdrawal request for ${formatNairaCompact(res.amount)} submitted (${res.reference}).`
    );
  };

  const handleApplyReferralCode = async (referralCode: string) => {
    const res = await apiRequest<{ message: string }>('/api/referrals/apply', {
      method: 'POST',
      body: { referralCode },
    });
    notify('success', res.message);
  };

  const handleSubmitKyc = async (payload: {
    fullName: string;
    idType: string;
    idNumber: string;
    country: string;
    dateOfBirth: string;
  }) => {
    await apiRequest('/api/kyc/submit', { method: 'POST', body: payload });
    notify('success', 'KYC documents submitted for compliance review.');
  };

  const handleSubmitSupportTicket = async (payload: {
    category: string;
    subject: string;
    message: string;
  }) => {
    const res = await apiRequest<{ ticketRef: string }>('/api/support', {
      method: 'POST',
      body: payload,
    });
    notify('success', `Support ticket ${res.ticketRef} submitted to Vantex Investor Relations.`);
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await apiRequest('/api/notifications/read', { method: 'POST' });
    } catch {
      // ignore
    }
  };

  const handleSaveProfile = async (data: {
    fullName: string;
    phone: string;
    country: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
  }) => {
    let currentUser = auth.currentUser;
    if (!currentUser) {
      currentUser = await handleSignIn();
      if (!currentUser) return;
    }
    const uid = currentUser.uid;
    const now = new Date().toISOString();
    const docPath = `investors/${uid}`;
    const payload: InvestorProfile = {
      ownerId: uid,
      fullName: data.fullName,
      email: currentUser.email || '',
      phone: data.phone,
      country: data.country,
      bankName: data.bankName,
      accountName: data.accountName,
      accountNumber: data.accountNumber,
      createdAt: profile?.createdAt || now,
      updatedAt: now,
    };

    try {
      await setDoc(doc(db, 'investors', uid), payload);
      notify('success', 'Investor profile and bank account details saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  };

  const openDashboardOverview = () => {
    setDashboardTab('overview');
    navigate('dashboard');
  };

  const openDashboardReferrals = () => {
    setDashboardTab('referrals');
    navigate('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#06110d] text-slate-100">
      <MarketTicker items={marketItems} source={marketSource} />
      <Navbar
        user={user}
        isAdmin={isAdmin}
        view={view}
        notifications={notifications}
        onChangeView={navigate}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onMarkNotificationsRead={handleMarkNotificationsRead}
        signingIn={signingIn}
      />

      {showBrowserFallback && !user && (
        <div className="border-b border-[#d4af37]/30 bg-[#12251c] px-4 py-2.5 text-center text-xs text-[#f7e49e]">
          Sign-in popups can be blocked inside embedded previews.{' '}
          <a
            href={getStandaloneUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold underline hover:text-white"
          >
            Open in Browser to Sign In
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {pendingRefCode && !user && (
        <div className="border-b border-emerald-500/30 bg-emerald-950/60 px-4 py-2 text-center text-xs text-emerald-200">
          Referral invite code{' '}
          <strong className="font-mono-num text-[#f3d77c]">{pendingRefCode}</strong> detected! Sign
          in with Google to link your invite and start investing.
        </div>
      )}

      <main>
        {view === 'admin' && isAdmin ? (
          <AdminConsoleView onNotify={notify} onPackagesChanged={loadPackages} />
        ) : view === 'packages' ? (
          <PackagesPage
            packages={packages}
            loadingPackages={loadingPackages}
            onSelectPackage={handleSelectPackage}
            onNavigate={navigate}
            onOpenReferrals={openDashboardReferrals}
          />
        ) : view === 'about' ? (
          <AboutPage onNavigate={navigate} />
        ) : view === 'landing' ? (
          <LandingView
            isSignedIn={Boolean(user)}
            onNavigate={navigate}
            onOpenDashboard={openDashboardOverview}
            onOpenReferrals={openDashboardReferrals}
          />
        ) : (
          <DashboardView
            user={user}
            wallet={wallet}
            profile={profile}
            kyc={kyc}
            packages={packages}
            deposits={deposits}
            investments={investments}
            transactions={transactions}
            withdrawals={withdrawals}
            referrals={referrals}
            supportTickets={supportTickets}
            activeTab={dashboardTab}
            pendingRefCode={pendingRefCode}
            onChangeTab={setDashboardTab}
            onSignIn={handleSignIn}
            signingIn={signingIn}
            onOpenDeposit={() => setDepositModalOpen(true)}
            onSelectPackage={handleSelectPackage}
            onSubmitWithdrawal={handleSubmitWithdrawal}
            onApplyReferralCode={handleApplyReferralCode}
            onSubmitKyc={handleSubmitKyc}
            onSubmitSupportTicket={handleSubmitSupportTicket}
            onSaveProfile={handleSaveProfile}
          />
        )}
      </main>

      <InvestModal
        pkg={selectedPackage}
        wallet={wallet}
        onClose={() => setSelectedPackage(null)}
        onConfirmInvest={handleConfirmInvest}
        onOpenDeposit={() => setDepositModalOpen(true)}
      />

      <DepositModal
        open={depositModalOpen}
        defaultName={profile?.fullName || user?.displayName || ''}
        defaultBank={profile?.bankName}
        onClose={() => setDepositModalOpen(false)}
        onSubmitDeposit={handleSubmitDeposit}
      />

      <OnboardingModal
        open={Boolean(
          user &&
            profileLoaded &&
            !profile?.accountNumber &&
            !onboardingDismissed &&
            view !== 'admin'
        )}
        defaultName={profile?.fullName || user?.displayName || ''}
        email={user?.email || ''}
        defaultReferralCode={pendingRefCode}
        alreadyReferred={Boolean(wallet?.referredByCode)}
        onSkip={() => setOnboardingDismissed(true)}
        onComplete={async (data) => {
          await handleSaveProfile({
            fullName: data.fullName,
            phone: data.phone,
            country: data.country,
            bankName: data.bankName,
            accountName: data.accountName,
            accountNumber: data.accountNumber,
          });
          if (data.referralCode && !wallet?.referredByCode) {
            try {
              await handleApplyReferralCode(data.referralCode);
            } catch (err) {
              notify(
                'error',
                err instanceof Error ? err.message : 'Profile saved, but referral code could not be applied.'
              );
            }
          }
          setOnboardingDismissed(true);
        }}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-3 rounded-2xl border border-emerald-800 bg-[#0b1d16] px-4 py-3 text-xs font-medium text-white shadow-2xl">
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
