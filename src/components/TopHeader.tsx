import { useState, useEffect } from 'react';
import type { NotificationItem, UserAccount } from '../types';
import {
  Bell,
  LogOut,
  User,
  Recycle,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';

interface TopHeaderProps {
  user?: UserAccount;
  currentUser?: UserAccount;
  notifications?: NotificationItem[];
  onMarkRead?: (id: string) => void;
  onOpenAccount: () => void;
  onLogout: () => void;
}

export function TopHeader({
  user,
  currentUser,
  notifications = [],
  onMarkRead,
  onOpenAccount,
  onLogout,
}: TopHeaderProps) {
  const [showNotifs, setShowNotifs] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('blr_theme');
    return saved === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('blr_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('blr_theme', 'light');
    }
  }, [isDark]);

  const activeUser = user || currentUser;
  if (!activeUser) return null;

  const myNotifs = notifications.filter(
    (n) => n.userEmail === activeUser.email || n.userEmail === 'ALL'
  );
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-emerald-900 dark:bg-slate-900 text-white shadow-md border-b border-emerald-800 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="bg-emerald-700 dark:bg-emerald-800 p-2 rounded-lg">
            <Recycle className="w-6 h-6 text-emerald-200" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">
              Namma Bengaluru Civic Waste Portal
            </h1>
            <p className="text-xs text-emerald-200 dark:text-slate-400 mt-0.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Role: {activeUser.role.replace('_', ' ').toUpperCase()}</span>
              <span className="mx-1">•</span>
              <span>ID: {activeUser.accountNumber}</span>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="p-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-200 transition"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle color theme"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifs((prev) => !prev)}
              className="relative p-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Notifications ({myNotifs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotifs(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                  {myNotifs.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                      No notifications yet.
                    </p>
                  ) : (
                    myNotifs.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => onMarkRead?.(n.id)}
                        className={`p-3 text-xs cursor-pointer transition ${
                          n.read
                            ? 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            : 'bg-emerald-50/70 dark:bg-emerald-950/50 text-slate-900 dark:text-white font-medium'
                        }`}
                      >
                        <p>{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {n.createdAt}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Button */}
          <button
            type="button"
            onClick={onOpenAccount}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium transition"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">
              {activeUser.callingName || activeUser.name}
            </span>
          </button>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-sm font-medium transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}