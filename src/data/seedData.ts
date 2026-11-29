import type {
  UserAccount,
  Complaint,
  ServiceBooking,
  PlatformRules,
  NotificationItem,
} from '../types';

export const BENGALURU_WARDS: Record<
  string,
  {
    name: string;
    lat: number;
    lng: number;
    zone?: string;
    areaSqKm?: number;
    bounds?: [[number, number], [number, number]];
  }
> = {
  '151': { name: 'Koramangala', lat: 12.9352, lng: 77.6245, zone: 'South' },
  '174': { name: 'HSR Layout', lat: 12.9121, lng: 77.6446, zone: 'Bommanahalli' },
  '177': { name: 'JP Nagar', lat: 12.9063, lng: 77.5857, zone: 'South' },
  '168': { name: 'Jayanagar', lat: 12.9308, lng: 77.5838, zone: 'South' },
  '82': { name: 'Indiranagar', lat: 12.9784, lng: 77.6408, zone: 'East' },
  '198': {
    name: 'Hemmigepura (RR Nagar)',
    lat: 12.88193,
    lng: 77.4855,
    zone: 'Rajarajeshwari Nagar',
    areaSqKm: 30.5,
    bounds: [
      [12.86193, 77.4655],
      [12.90193, 77.5055],
    ],
  },
};

export const INITIAL_USERS: UserAccount[] = [];

export const INITIAL_COMPLAINTS: Complaint[] = [];

export const INITIAL_BOOKINGS: ServiceBooking[] = [];

export const INITIAL_RULES: PlatformRules = {
  prohibitedMaterials:
    'Do NOT include industrial chemical drums, radioactive items, live ammunition, asbestos sheets, or unsealed syringes in standard/bulky pickups.',
  civicWarnings:
    'BBMP Mandate: Mixing wet and dry waste attracts a spot fine of ₹500 for individuals and ₹5,000 for bulk generators. Keep hazardous batteries and sanitary waste wrapped separately.',
  chatbotAllowedNote:
    'Strictly restricted to Waste Segregation & Bin Placement queries (Wet, Dry, Hazardous, Biomedical).',
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const VENDORS_AND_CONTRACTS: {
  vendor: string;
  category: string;
  contractId: string;
  wardZone: string;
  validTill: string;
}[] = [];
