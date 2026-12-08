import type {
  UserAccount,
  DriverWasteType,
  Complaint,
  ServiceBooking,
  NotificationItem,
  ScoreTicket,
  PlatformRules,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_COMPLAINTS,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RULES,
} from '../data/seedData';
import { DEMO_PARTNER_UPI_ID } from './payments';

const KEYS = {
  USERS: 'blr_waste_users',
  DEVICE_ACCOUNTS: 'blr_device_accounts',
  ACTIVE_USER_ID: 'blr_active_user_id',
  DEFAULT_USER_ID: 'blr_default_user_id',
  COMPLAINTS: 'blr_waste_complaints',
  BOOKINGS: 'blr_waste_bookings',
  NOTIFICATIONS: 'blr_waste_notifications',
  TICKETS: 'blr_waste_tickets',
  RULES: 'blr_waste_rules',
  THEME: 'blr_waste_theme',
  LIVE_GPS_PREFIX: 'blr_live_gps_',
  DEMO_CLEARED_FLAG: 'blr_demo_and_logins_cleared_v3',
  MADHUSHREE_CLEARED_FLAG: 'blr_madhushree_test_cleared_v2',
  DEMO_SEEDED_FLAG: 'blr_demo_data_seeded_v4',
  DEMO_PROFILE_FIELDS_FLAG: 'blr_demo_profile_fields_v1',
};

const DEMO_COMPLAINT_IDS = new Set(['CMP-1001']);
const DEMO_BOOKING_IDS = new Set(['PKP-2001']);
const DEMO_NOTIFICATION_IDS = new Set(['n-1', 'n-2']);

function purgeMadhushreeTestAccountsOnce(): void {
  if (typeof localStorage === 'undefined') return;
  if (localStorage.getItem(KEYS.MADHUSHREE_CLEARED_FLAG) === 'true') return;

  const isMadhushreeEmail = (email?: string) =>
    Boolean(email?.trim().toLowerCase().startsWith('madhushree'));

  try {
    const rawUsers = localStorage.getItem(KEYS.USERS);
    if (rawUsers) {
      const parsed = JSON.parse(rawUsers) as UserAccount[];
      const removedIds = parsed
        .filter((u) => isMadhushreeEmail(u.email))
        .map((u) => u.id);
      const kept = parsed.filter((u) => !isMadhushreeEmail(u.email));
      const keptIds = new Set(kept.map((u) => u.id));
      localStorage.setItem(KEYS.USERS, JSON.stringify(kept));

      removedIds.forEach((id) => localStorage.removeItem(`${KEYS.LIVE_GPS_PREFIX}${id}`));

      const rawDeviceIds = localStorage.getItem(KEYS.DEVICE_ACCOUNTS);
      if (rawDeviceIds) {
        const deviceIds = JSON.parse(rawDeviceIds) as string[];
        localStorage.setItem(
          KEYS.DEVICE_ACCOUNTS,
          JSON.stringify(deviceIds.filter((id) => keptIds.has(id)))
        );
      }

      const activeId = localStorage.getItem(KEYS.ACTIVE_USER_ID);
      if (activeId && !keptIds.has(activeId)) {
        localStorage.removeItem(KEYS.ACTIVE_USER_ID);
      }

      const defaultId = localStorage.getItem(KEYS.DEFAULT_USER_ID);
      if (defaultId && !keptIds.has(defaultId)) {
        localStorage.removeItem(KEYS.DEFAULT_USER_ID);
      }
    }

    const rawComplaints = localStorage.getItem(KEYS.COMPLAINTS);
    if (rawComplaints) {
      const parsed = JSON.parse(rawComplaints) as Complaint[];
      localStorage.setItem(
        KEYS.COMPLAINTS,
        JSON.stringify(
          parsed.filter(
            (c) => !isMadhushreeEmail(c.authorEmail) && !isMadhushreeEmail(c.assignedToEmail)
          )
        )
      );
    }

    const rawBookings = localStorage.getItem(KEYS.BOOKINGS);
    if (rawBookings) {
      const parsed = JSON.parse(rawBookings) as ServiceBooking[];
      localStorage.setItem(
        KEYS.BOOKINGS,
        JSON.stringify(parsed.filter((b) => !isMadhushreeEmail(b.residentEmail)))
      );
    }

    const rawNotifications = localStorage.getItem(KEYS.NOTIFICATIONS);
    if (rawNotifications) {
      const parsed = JSON.parse(rawNotifications) as NotificationItem[];
      localStorage.setItem(
        KEYS.NOTIFICATIONS,
        JSON.stringify(parsed.filter((n) => !isMadhushreeEmail(n.userEmail)))
      );
    }

    const rawTickets = localStorage.getItem(KEYS.TICKETS);
    if (rawTickets) {
      const parsed = JSON.parse(rawTickets) as ScoreTicket[];
      localStorage.setItem(
        KEYS.TICKETS,
        JSON.stringify(parsed.filter((t) => !isMadhushreeEmail(t.staffEmail)))
      );
    }
  } catch {
    // Ignore malformed localStorage entries
  }

  localStorage.setItem(KEYS.MADHUSHREE_CLEARED_FLAG, 'true');
}

purgeMadhushreeTestAccountsOnce();

function purgeDemoDataOnce(): void {
  if (typeof localStorage === 'undefined') return;
  if (localStorage.getItem(KEYS.DEMO_CLEARED_FLAG) === 'true') return;

  try {
    localStorage.setItem(KEYS.USERS, JSON.stringify([]));
    localStorage.setItem(KEYS.DEVICE_ACCOUNTS, JSON.stringify([]));
    localStorage.removeItem(KEYS.ACTIVE_USER_ID);
    localStorage.removeItem(KEYS.DEFAULT_USER_ID);

    const rawComplaints = localStorage.getItem(KEYS.COMPLAINTS);
    if (rawComplaints) {
      const parsed = JSON.parse(rawComplaints) as Complaint[];
      localStorage.setItem(
        KEYS.COMPLAINTS,
        JSON.stringify(parsed.filter((c) => !DEMO_COMPLAINT_IDS.has(c.id)))
      );
    }

    const rawBookings = localStorage.getItem(KEYS.BOOKINGS);
    if (rawBookings) {
      const parsed = JSON.parse(rawBookings) as ServiceBooking[];
      localStorage.setItem(
        KEYS.BOOKINGS,
        JSON.stringify(parsed.filter((b) => !DEMO_BOOKING_IDS.has(b.id)))
      );
    }

    const rawNotifications = localStorage.getItem(KEYS.NOTIFICATIONS);
    if (rawNotifications) {
      const parsed = JSON.parse(rawNotifications) as NotificationItem[];
      localStorage.setItem(
        KEYS.NOTIFICATIONS,
        JSON.stringify(parsed.filter((n) => !DEMO_NOTIFICATION_IDS.has(n.id)))
      );
    }
  } catch {
    // Ignore malformed localStorage entries
  }

  localStorage.setItem(KEYS.DEMO_CLEARED_FLAG, 'true');
}

purgeDemoDataOnce();

function seedDemoDataOnce(): void {
  if (typeof localStorage === 'undefined') return;
  if (localStorage.getItem(KEYS.DEMO_SEEDED_FLAG) === 'true') return;

  const seedIfEmpty = <T,>(key: string, initialData: T[]) => {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(key, JSON.stringify(initialData));
    }
  };

  seedIfEmpty(KEYS.USERS, INITIAL_USERS);
  seedIfEmpty(KEYS.COMPLAINTS, INITIAL_COMPLAINTS);
  seedIfEmpty(KEYS.BOOKINGS, INITIAL_BOOKINGS);
  seedIfEmpty(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);

  localStorage.setItem(KEYS.DEMO_SEEDED_FLAG, 'true');
}

seedDemoDataOnce();

function addDemoProfileFieldsOnce(): void {
  if (typeof localStorage === 'undefined') return;
  if (localStorage.getItem(KEYS.DEMO_PROFILE_FIELDS_FLAG) === 'true') return;

  const rawUsers = localStorage.getItem(KEYS.USERS);
  if (rawUsers) {
    const users = JSON.parse(rawUsers) as UserAccount[];
    const updatedUsers = users.map((user) => {
      if (user.id === 'u-res-1') {
        return {
          ...user,
          residentLat: user.residentLat ?? 12.9352,
          residentLng: user.residentLng ?? 77.621,
          residentLocationUpdatedAt: user.residentLocationUpdatedAt ?? 'Demo location',
        };
      }
      if (user.id === 'u-ngo-2' && user.serviceType === 'Paid') {
        return { ...user, partnerUpiId: user.partnerUpiId ?? DEMO_PARTNER_UPI_ID };
      }
      return user;
    });
    localStorage.setItem(KEYS.USERS, JSON.stringify(updatedUsers));
  }

  localStorage.setItem(KEYS.DEMO_PROFILE_FIELDS_FLAG, 'true');
}

addDemoProfileFieldsOnce();

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const db = {
  getUsers: () => read<UserAccount[]>(KEYS.USERS, INITIAL_USERS),
  saveUsers: (users: UserAccount[]) => write(KEYS.USERS, users),

  getDeviceAccountIds: () => read<string[]>(KEYS.DEVICE_ACCOUNTS, []),
  saveDeviceAccountIds: (ids: string[]) => write(KEYS.DEVICE_ACCOUNTS, ids),

  getActiveUserId: () => localStorage.getItem(KEYS.ACTIVE_USER_ID),
  setActiveUserId: (id: string | null) =>
    id ? localStorage.setItem(KEYS.ACTIVE_USER_ID, id) : localStorage.removeItem(KEYS.ACTIVE_USER_ID),

  getDefaultUserId: () => localStorage.getItem(KEYS.DEFAULT_USER_ID),
  setDefaultUserId: (id: string | null) =>
    id ? localStorage.setItem(KEYS.DEFAULT_USER_ID, id) : localStorage.removeItem(KEYS.DEFAULT_USER_ID),

  getComplaints: () => read<Complaint[]>(KEYS.COMPLAINTS, INITIAL_COMPLAINTS),
  saveComplaints: (list: Complaint[]) => write(KEYS.COMPLAINTS, list),

  getBookings: () => read<ServiceBooking[]>(KEYS.BOOKINGS, INITIAL_BOOKINGS),
  saveBookings: (list: ServiceBooking[]) => write(KEYS.BOOKINGS, list),

  getNotifications: () => read<NotificationItem[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS),
  saveNotifications: (list: NotificationItem[]) => write(KEYS.NOTIFICATIONS, list),

  pushNotification: (n: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
    const list = db.getNotifications();
    const item: NotificationItem = {
      ...n,
      id: 'n-' + Date.now(),
      createdAt: new Date().toLocaleString(),
      read: false,
    };
    db.saveNotifications([item, ...list]);
  },

  getTickets: () => read<ScoreTicket[]>(KEYS.TICKETS, []),
  saveTickets: (list: ScoreTicket[]) => write(KEYS.TICKETS, list),

  getRules: () => read<PlatformRules>(KEYS.RULES, INITIAL_RULES),
  saveRules: (rules: PlatformRules) => write(KEYS.RULES, rules),

  getTheme: (): 'light' | 'dark' => (localStorage.getItem(KEYS.THEME) as 'light' | 'dark') || 'light',
  setTheme: (theme: 'light' | 'dark') => localStorage.setItem(KEYS.THEME, theme),
};

export interface LiveGpsBroadcast {
  driverId: string;
  driverEmail: string;
  wardNumber?: string;
  locality?: string;
  gpsActive: boolean;
  wasteType?: DriverWasteType;
  lat?: number;
  lng?: number;
  accuracy?: number;
  updatedAt?: string;
}

const GPS_CHANNEL_NAME = 'blr_live_gps_channel';

/**
 * Supabase-Ready Live GPS Telemetry Adapter
 * - Right now: Persists latest driver telemetry in localStorage & syncs across tabs via BroadcastChannel + storage events.
 * - Later: When you add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env, plug your Supabase Realtime channel
 *   and upsert into `driver_locations` right inside `broadcast()` and `subscribe()`.
 */
export const gpsSync = {
  isSupabaseConfigured: () =>
    Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),

  getLatestForDriver: (driverId: string): LiveGpsBroadcast | null => {
    try {
      const raw = localStorage.getItem(`${KEYS.LIVE_GPS_PREFIX}${driverId}`);
      return raw ? (JSON.parse(raw) as LiveGpsBroadcast) : null;
    } catch {
      return null;
    }
  },

  broadcast: (payload: LiveGpsBroadcast) => {
    try {
      if (payload.gpsActive) {
        localStorage.setItem(`${KEYS.LIVE_GPS_PREFIX}${payload.driverId}`, JSON.stringify(payload));
      } else {
        localStorage.removeItem(`${KEYS.LIVE_GPS_PREFIX}${payload.driverId}`);
      }
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(GPS_CHANNEL_NAME);
        ch.postMessage(payload);
        ch.close();
      }
    } catch {
      // Ignore BroadcastChannel/storage errors in restricted environments
    }
  },

  subscribe: (onUpdate: (payload: LiveGpsBroadcast) => void): (() => void) => {
    const cleanups: (() => void)[] = [];

    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(GPS_CHANNEL_NAME);
      ch.onmessage = (ev: MessageEvent<LiveGpsBroadcast>) => {
        if (ev.data && ev.data.driverId) {
          onUpdate(ev.data);
        }
      };
      cleanups.push(() => ch.close());
    }

    if (typeof window !== 'undefined') {
      const onStorage = (ev: StorageEvent) => {
        if (!ev.key?.startsWith(KEYS.LIVE_GPS_PREFIX)) return;
        const driverId = ev.key.slice(KEYS.LIVE_GPS_PREFIX.length);
        if (!ev.newValue) {
          onUpdate({ driverId, driverEmail: '', gpsActive: false });
          return;
        }
        try {
          const parsed = JSON.parse(ev.newValue) as LiveGpsBroadcast;
          onUpdate(parsed);
        } catch {
          // Ignore malformed GPS storage event
        }
      };
      window.addEventListener('storage', onStorage);
      cleanups.push(() => window.removeEventListener('storage', onStorage));
    }

    return () => cleanups.forEach((fn) => fn());
  },
};

export function generateCode(prefix: string): string {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}