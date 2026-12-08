import { useState, useEffect } from 'react';
import type { NotificationItem, UserAccount, UserRole } from '../types';
import {
  Bell,
  LogOut,
  Recycle,
  ShieldCheck,
  Sun,
  Moon,
  MoreVertical,
  X,
  MapPin,
  FileWarning,
  Truck,
  Users,
  ClipboardCheck,
  Calendar,
  Settings,
  HelpCircle,
  Layers,
  UserCog,
  BarChart3,
  Award,
  FileText,
  Building2,
} from 'lucide-react';

interface TopHeaderProps {
  user?: UserAccount;
  currentUser?: UserAccount;
  notifications?: NotificationItem[];
  onMarkRead?: (id: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
  onLogout: () => void;
}

const ROLE_FEATURES: Record<
  UserRole,
  { index: number; shortLabel: string; label: string; description: string; icon: typeof MapPin }[]
> = {
  resident: [
    { index: 0, shortLabel: 'Live Map', label: '1. Home & GPS Map', description: 'Live ward truck tracking & ETA', icon: MapPin },
    { index: 1, shortLabel: 'Segregation', label: '2. Waste & Help Hub', description: 'Segregation guide & disposal tips', icon: HelpCircle },
    { index: 2, shortLabel: 'Complaints', label: '3. Complaints', description: 'Report missed pickups or dumping', icon: FileWarning },
    { index: 3, shortLabel: 'Services', label: '4. Services & Marketplace', description: 'Book bulky waste & NGO pickups', icon: Layers },
    { index: 4, shortLabel: 'Settings', label: 'Profile & Settings', description: 'Ward location, driver link & profile', icon: UserCog },
  ],
  driver: [
    { index: 0, shortLabel: 'Live GPS', label: '1. GPS Control & Resident Rating', description: 'Broadcast live GPS & rate residents', icon: Truck },
    { index: 1, shortLabel: 'Segregation', label: '2. Segregation Guidelines', description: 'Waste sorting rules & household lookup', icon: HelpCircle },
    { index: 2, shortLabel: 'Complaints', label: '3. Driver Complaints', description: 'Report blocked roads & route issues', icon: FileWarning },
    { index: 3, shortLabel: 'Settings', label: '4. Settings & Profile', description: 'Driver profile & appearance', icon: UserCog },
  ],
  clearing_staff: [
    { index: 0, shortLabel: 'Assigned', label: '1. Assigned Complaints', description: 'Resolve & reply to resident tickets', icon: ClipboardCheck },
    { index: 1, shortLabel: 'Completed', label: '2. Completed & Performance', description: 'View resolved work & raise score tickets', icon: Award },
    { index: 2, shortLabel: 'Settings', label: '3. Settings & Profile', description: 'Staff profile & appearance', icon: UserCog },
  ],
  govt_worker: [
    { index: 0, shortLabel: 'Audits', label: '1. Assignment & Score Audits', description: 'Assign complaints & audit score tickets', icon: Users },
    { index: 1, shortLabel: 'Fleet', label: '2. Workforce & Fleet', description: 'View clearing staff, drivers & partners', icon: Truck },
    { index: 2, shortLabel: 'Contracts', label: '3. Vendors & Contracts', description: 'Signed BBMP contracts registry', icon: FileText },
    { index: 3, shortLabel: 'Settings', label: '4. Settings & Profile', description: 'Department profile & appearance', icon: UserCog },
  ],
  admin: [
    { index: 0, shortLabel: 'Approvals', label: '1. User & Role Verification', description: 'Approve drivers, NGOs & staff', icon: Users },
    { index: 1, shortLabel: 'Analytics', label: '2. Master Analytics', description: 'Ward coverage, fleet & revenue', icon: BarChart3 },
    { index: 2, shortLabel: 'Rules', label: '3. Content & Rules', description: 'Configure civic rules & warnings', icon: Settings },
    { index: 3, shortLabel: 'Settings', label: '4. Settings & Profile', description: 'Admin profile & appearance', icon: UserCog },
  ],
  partner: [
    { index: 0, shortLabel: 'Orders', label: '1. Incoming Requests & Orders', description: 'Confirm resident pickup slots & notices', icon: Calendar },
    { index: 1, shortLabel: 'Directory', label: '2. Public Profile', description: 'Directory listing, UPI QR & rate card', icon: Building2 },
    { index: 2, shortLabel: 'Settings', label: '3. Settings & Profile', description: 'Partner profile & appearance', icon: UserCog },
  ],
};

export function TopHeader({
  user,
  currentUser,
  notifications = [],
  onMarkRead,
  theme,
  onToggleTheme,
  onOpenAccountModal,
  onLogout,
}: TopHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showNotifsInDrawer, setShowNotifsInDrawer] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeUser = user || currentUser;

  useEffect(() => {
    setActiveIndex(0);
  }, [activeUser?.id]);

  if (!activeUser) return null;

  const myNotifs = notifications.filter(
    (n) => n.userEmail === activeUser.email || n.userEmail === 'ALL'
  );
  const unreadCount = myNotifs.filter((n) => !n.read).length;
  const features = ROLE_FEATURES[activeUser.role] || [];

  const handleFeatureSelect = (index: number, label: string) => {
    setActiveIndex(index);
    setDrawerOpen(false);
    window.dispatchEvent(new CustomEvent('civic-nav-select', { detail: { index, label } }));
  };

  return (
    <>
      <header
        className="top-header"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-color)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          {/* Left: Drawer Button + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              title="Open All Features & Account Menu"
              className="top-header-icon-button shrink-0"
              style={{
                position: 'relative',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MoreVertical size={17} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    width: '9px',
                    height: '9px',
                    borderRadius: '999px',
                    backgroundColor: '#d97706',
                  }}
                />
              )}
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="top-header-brand-mark shrink-0"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #0f766e 0%, #123f3a 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Recycle size={16} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold tracking-tight leading-none truncate">
                  Namma Bengaluru Civic Ops
                </h1>
                <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>{activeUser.role.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}</span>
                  <span>•</span>
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>{activeUser.accountNumber}</span>
                  {activeUser.wardNumber && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <span className="hidden sm:inline font-semibold text-emerald-700">
                        Ward {activeUser.wardNumber}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Center: Desktop Segmented Pill Navigation (>= 768px) */}
          <nav
            aria-label="Primary sections"
            className="top-header-desktop-nav"
            style={{
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.2rem',
              borderRadius: '8px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
            }}
          >
            {features.map((item) => {
              const Icon = item.icon;
              const isActive = activeIndex === item.index;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleFeatureSelect(item.index, item.label)}
                  className={`nav-pill ${isActive ? 'active' : ''}`}
                >
                  <Icon size={14} />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Quick Theme & Alerts Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="top-header-icon-button"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: theme === 'dark' ? '#fbbf24' : 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowNotifsInDrawer(true);
                setDrawerOpen(true);
              }}
              title="Notifications"
              className="top-header-icon-button"
              style={{
                position: 'relative',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    minWidth: '16px',
                    height: '16px',
                    padding: '0 4px',
                    borderRadius: '999px',
                    backgroundColor: '#d97706',
                    color: '#ffffff',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile (< 768px) Horizontal Scrollable Pill Bar */}
        <nav
          aria-label="Mobile sections"
          className="top-header-mobile-nav"
        >
          {features.map((item) => {
            const Icon = item.icon;
            const isActive = activeIndex === item.index;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleFeatureSelect(item.index, item.label)}
                className={`nav-pill ${isActive ? 'active' : ''}`}
              >
                <Icon size={14} />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Slide-Over Drawer */}
      {drawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
          }}
        >
          <div
            onClick={() => setDrawerOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(9, 13, 20, 0.55)',
            }}
          />

          <aside
            style={{
              position: 'relative',
              width: '310px',
              maxWidth: '85vw',
              height: '100%',
              backgroundColor: 'var(--bg-surface)',
              borderRight: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              overflowY: 'auto',
              zIndex: 10,
            }}
          >
            <div>
              <div
                style={{
                  padding: '1rem 1.25rem',
                  borderBottom: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div className="flex items-center gap-2">
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      backgroundColor: '#0f766e',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Recycle size={15} />
                  </div>
                  <span className="font-bold text-sm">Command Menu</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  style={{
                    padding: '0.35rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-page)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <div
                style={{
                  padding: '0.9rem 1.25rem',
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <div className="text-sm font-bold">{activeUser.name}</div>
                <div className="text-xs text-slate-500">{activeUser.email}</div>
                <div
                  style={{
                    display: 'inline-block',
                    marginTop: '0.4rem',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                  }}
                >
                  {activeUser.role.replace('_', ' ').toUpperCase()} • {activeUser.accountNumber}
                </div>
              </div>

              <div style={{ padding: '0.85rem 0.75rem' }}>
                <div
                  style={{
                    padding: '0 0.5rem 0.5rem',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-muted)',
                  }}
                >
                  Workspace Views
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {features.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeIndex === item.index;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleFeatureSelect(item.index, item.label)}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.65rem',
                          padding: '0.6rem 0.65rem',
                          borderRadius: '8px',
                          borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                          borderTop: 'none',
                          borderRight: 'none',
                          borderBottom: 'none',
                          backgroundColor: isActive ? 'var(--primary-soft)' : 'transparent',
                          color: 'var(--text-primary)',
                          textAlign: 'left',
                          width: '100%',
                        }}
                      >
                        <Icon size={16} style={{ marginTop: '2px', color: 'var(--primary)', flexShrink: 0 }} />
                        <div>
                          <div className="text-xs font-semibold">{item.label}</div>
                          <div className="text-[11px] text-slate-500">{item.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ padding: '0 0.75rem 0.85rem' }}>
                <button
                  type="button"
                  onClick={() => setShowNotifsInDrawer((prev) => !prev)}
                  className="btn btn-outline w-full"
                  style={{ justifyContent: 'space-between' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Bell size={15} /> Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        backgroundColor: '#d97706',
                        color: '#ffffff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.1rem 0.45rem',
                        borderRadius: '999px',
                      }}
                    >
                      {unreadCount} new
                    </span>
                  )}
                </button>

                {showNotifsInDrawer && (
                  <div
                    style={{
                      marginTop: '0.5rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      maxHeight: '180px',
                      overflowY: 'auto',
                    }}
                  >
                    {myNotifs.length === 0 ? (
                      <p className="p-3 text-xs text-slate-500 text-center">No notifications yet.</p>
                    ) : (
                      myNotifs.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => onMarkRead?.(n.id)}
                          style={{
                            padding: '0.6rem 0.75rem',
                            borderBottom: '1px solid var(--border-color)',
                            backgroundColor: n.read ? 'var(--bg-surface)' : 'var(--primary-soft)',
                            cursor: 'pointer',
                          }}
                          className="text-xs"
                        >
                          <p>{n.message}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">{n.createdAt}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                padding: '0.85rem 1rem',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenAccountModal();
                }}
                className="btn btn-outline w-full"
                style={{ justifyContent: 'flex-start' }}
              >
                <Users size={15} /> Switch / Manage Accounts
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                className="btn btn-outline w-full"
                style={{ justifyContent: 'flex-start' }}
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {theme === 'dark' ? 'Switch to Light Surface' : 'Switch to Slate Surface'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="btn btn-alert w-full"
                style={{ justifyContent: 'flex-start' }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}