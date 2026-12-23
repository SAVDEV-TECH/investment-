import React from 'react';
import { User } from 'firebase/auth';
import {
  Bell,
  CheckCheck,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  X,
} from 'lucide-react';
import { AppView, NotificationRecord } from '../types';

interface NavbarProps {
  user: User | null;
  isAdmin: boolean;
  view: AppView;
  notifications: NotificationRecord[];
  onChangeView: (view: AppView) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onMarkNotificationsRead: () => void;
  signingIn: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  isAdmin,
  view,
  notifications,
  onChangeView,
  onSignIn,
  onSignOut,
  onMarkNotificationsRead,
  signingIn,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navigateSection = (sectionId: string) => {
    setMobileOpen(false);
    if (view !== 'landing') {
      onChangeView('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/60 bg-[#06110d]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onChangeView('landing')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-gradient-to-br from-[#133326] to-[#081711] shadow-lg shadow-emerald-950/60">
            <span className="gold-gradient-text text-xl font-extrabold tracking-tight">V</span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#06110d] bg-emerald-400" />
          </div>
          <div>
            <span className="text-base font-extrabold tracking-wide text-white">
              VANTEX <span className="text-[#d4af37]">CAPITAL</span>
            </span>
            <p className="text-[11px] font-medium tracking-widest text-emerald-400/80 uppercase">
              Est. 2018 · New Zealand
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-7 lg:flex">
          <button
            type="button"
            onClick={() => navigateSection('packages')}
            className="text-sm font-medium text-slate-300 transition hover:text-[#e7c867]"
          >
            Packages
          </button>
          <button
            type="button"
            onClick={() => navigateSection('calculator')}
            className="text-sm font-medium text-slate-300 transition hover:text-[#e7c867]"
          >
            Calculator
          </button>
          <button
            type="button"
            onClick={() => navigateSection('referral-program')}
            className="text-sm font-medium text-slate-300 transition hover:text-[#e7c867]"
          >
            Referral Bonus
          </button>
          <button
            type="button"
            onClick={() => navigateSection('about')}
            className="text-sm font-medium text-slate-300 transition hover:text-[#e7c867]"
          >
            About Us
          </button>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onChangeView(view === 'admin' ? 'dashboard' : 'admin')}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                view === 'admin'
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              {view === 'admin' ? 'Exit Admin' : 'Admin Back-Office'}
            </button>
          )}

          <button
            type="button"
            onClick={() => onChangeView(view === 'dashboard' ? 'landing' : 'dashboard')}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              view === 'dashboard'
                ? 'border-[#d4af37]/50 bg-[#d4af37]/15 text-[#f3d77c]'
                : 'border-emerald-800 bg-emerald-950/60 text-slate-200 hover:border-emerald-600 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            {view === 'dashboard' ? 'Home' : 'Investor Portal'}
          </button>

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-xl border border-emerald-900/80 bg-[#0b1c15] p-2.5 text-slate-300 transition hover:border-emerald-700 hover:text-white"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d4af37] px-1 text-[10px] font-extrabold text-[#06110d]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-emerald-800/80 bg-[#0a1913] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-emerald-900/70 px-4 py-3">
                    <span className="text-xs font-bold text-white">
                      Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onMarkNotificationsRead()}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-emerald-900/40 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-5 text-center text-xs text-slate-400">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 ${n.read ? 'opacity-70' : 'bg-emerald-950/35'}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-white">{n.title}</p>
                            {!n.read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#d4af37]" />
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                            {n.message}
                          </p>
                          <p className="mt-1.5 text-[10px] text-slate-500">
                            {new Date(n.createdAt).toLocaleString('en-NG', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-900/80 bg-[#0b1c15] py-1.5 pl-2.5 pr-2">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Investor'}
                  className="h-7 w-7 rounded-full border border-[#d4af37]/40 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
                  {(user.displayName || user.email || 'V')[0].toUpperCase()}
                </div>
              )}
              <span className="max-w-[100px] truncate text-xs font-medium text-slate-200">
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-900/60 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="gold-button inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold shadow-lg shadow-[#d4af37]/15 transition disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-xl border border-emerald-800/80 bg-emerald-950/60 p-2 text-slate-200 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-emerald-900/70 bg-[#081611] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigateSection('packages')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-emerald-950"
            >
              Investment Packages
            </button>
            <button
              type="button"
              onClick={() => navigateSection('calculator')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-emerald-950"
            >
              Return & Referral Calculator
            </button>
            <button
              type="button"
              onClick={() => navigateSection('referral-program')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-emerald-950"
            >
              Referral Bonus (5%)
            </button>
            <button
              type="button"
              onClick={() => navigateSection('about')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-emerald-950"
            >
              About Vantex Capital
            </button>
            <div className="my-2 border-t border-emerald-900/70" />
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onChangeView('admin');
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-sm font-bold text-amber-200"
              >
                <Shield className="h-4 w-4" />
                Admin Back-Office
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onChangeView(view === 'dashboard' ? 'landing' : 'dashboard');
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-800 bg-emerald-950/70 px-4 py-2.5 text-sm font-semibold text-white"
            >
              <LayoutDashboard className="h-4 w-4 text-[#d4af37]" />
              {view === 'dashboard' ? 'Back to Home' : 'Open Investor Portal'}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-900/60 bg-rose-950/30 px-4 py-2.5 text-sm font-semibold text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({user.displayName || user.email})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
                disabled={signingIn}
                className="gold-button flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
              >
                <LogIn className="h-4 w-4" />
                {signingIn ? 'Signing in...' : 'Sign in with Google'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
