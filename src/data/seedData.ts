import type {
  UserAccount,
  Complaint,
  ServiceBooking,
  PlatformRules,
  NotificationItem,
} from '../types';
import { DEMO_PARTNER_UPI_ID } from '../utils/payments';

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

export const DEMO_DRIVER_ID = 'u-drv-1';
export const DEMO_DRIVER_LOCATION = { lat: 12.9352, lng: 77.6245 };

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'u-res-1',
    accountNumber: 'BLR-RES-1001',
    role: 'resident',
    email: 'resident@blr.in',
    password: 'password123',
    name: 'Ananya Rao',
    callingName: 'Ananya',
    phone: '9845012345',
    address: '4th Block, Koramangala, Bengaluru',
    wardNumber: '151',
    assignedDriverName: 'Ramesh Kumar',
    assignedDriverEmail: 'driver@blr.in',
    residentLat: 12.9352,
    residentLng: 77.621,
    residentLocationUpdatedAt: 'Demo location',
    approved: true,
    civicGrade: 4.6,
    gradeCount: 5,
  },
  {
    id: DEMO_DRIVER_ID,
    accountNumber: 'BLR-DRV-2001',
    role: 'driver',
    email: 'driver@blr.in',
    password: 'password123',
    name: 'Ramesh Kumar',
    callingName: 'Ramesh',
    phone: '9845098765',
    address: 'BBMP Depot, Koramangala, Bengaluru',
    assignedWard: '151',
    gpsActive: false,
    approved: true,
  },
  {
    id: 'u-clr-1',
    accountNumber: 'BLR-CLR-3001',
    role: 'clearing_staff',
    email: 'clearing@blr.in',
    password: 'password123',
    name: 'Suresh Gowda',
    phone: '9845055511',
    address: 'South Zone Office, Bengaluru',
    approved: true,
  },
  {
    id: 'u-gov-1',
    accountNumber: 'BLR-GOV-4001',
    role: 'govt_worker',
    email: 'govt@blr.in',
    password: 'password123',
    name: 'Meera Nair (BBMP Nodal Officer)',
    phone: '9845044422',
    address: 'BBMP Head Office, NR Square, Bengaluru',
    approved: true,
  },
  {
    id: 'u-adm-1',
    accountNumber: 'BLR-ADM-5001',
    role: 'admin',
    email: 'admin@blr.in',
    password: 'password123',
    name: 'Portal Super Admin',
    phone: '9845000001',
    address: 'Civic Command Center, Bengaluru',
    approved: true,
  },
  {
    id: 'u-ngo-1',
    accountNumber: 'BLR-NGO-6001',
    role: 'partner',
    email: 'greenblr@ngo.org',
    password: 'password123',
    name: 'Hasiru Clean Bengaluru Trust',
    phone: '9845077788',
    address: 'Indiranagar 2nd Stage, Bengaluru',
    approved: true,
    partnerCategory: 'NGO',
    communityName: 'Hasiru Bengaluru Collective',
    serviceAreas: 'Koramangala, Indiranagar, HSR Layout',
    activities: 'Weekend lake cleanups, apartment composting workshops & zero-waste drives',
    serviceType: 'Free',
  },
  {
    id: 'u-ngo-2',
    accountNumber: 'BLR-NGO-6002',
    role: 'partner',
    email: 'ecohaul@blr.in',
    password: 'password123',
    name: 'Namma EcoHaul & Recycling Services',
    phone: '9845066699',
    address: 'JP Nagar 6th Phase, Bengaluru',
    approved: true,
    partnerCategory: 'Recyclable',
    communityName: 'Namma Circular Network',
    serviceAreas: 'JP Nagar, Jayanagar, BTM Layout',
    activities: 'Doorstep e-waste & bulky furniture recovery with certified recycling',
    serviceType: 'Paid',
    partnerUpiId: DEMO_PARTNER_UPI_ID,
  },
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'CMP-1001',
    authorEmail: 'resident@blr.in',
    authorRole: 'resident',
    name: 'Ananya Rao',
    phone: '9845012345',
    address: '4th Block, Koramangala, Bengaluru',
    subject: 'Uncollected mixed waste pile near 4th Block park corner',
    description: 'Garbage bags have been dumped beside the park gate since yesterday evening.',
    status: 'Assigned',
    assignedToEmail: 'clearing@blr.in',
    staffReply: 'Inspection team dispatched; clearing scheduled before 4:00 PM today.',
    createdAt: '2026-11-28 09:30 AM',
  },
];

export const INITIAL_BOOKINGS: ServiceBooking[] = [
  {
    id: 'PKP-2001',
    serviceTile: 'Recyclable Pickup',
    residentEmail: 'resident@blr.in',
    residentName: 'Ananya Rao',
    phone: '9845012345',
    address: '4th Block, Koramangala, Bengaluru',
    materials: 'Old newspapers, cardboard boxes, 2 broken keyboards',
    slot1: '2026-12-01 10:00 AM',
    slot2: '2026-12-01 04:00 PM',
    confirmedSlot: '2026-12-01 10:00 AM',
    status: 'Confirmed',
    paymentStatus: 'Paid',
    amount: 150,
    createdAt: '2026-11-28 11:00 AM',
  },
];

export const INITIAL_RULES: PlatformRules = {
  prohibitedMaterials:
    'Do NOT include industrial chemical drums, radioactive items, live ammunition, asbestos sheets, or unsealed syringes in standard/bulky pickups.',
  civicWarnings:
    'BBMP Mandate: Mixing wet and dry waste attracts a spot fine of ₹500 for individuals and ₹5,000 for bulk generators. Keep hazardous batteries and sanitary waste wrapped separately.',
  chatbotAllowedNote:
    'Strictly restricted to Waste Segregation & Bin Placement queries (Wet, Dry, Hazardous, Biomedical).',
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    userEmail: 'resident@blr.in',
    type: 'pickup_confirmed',
    message: 'Pickup PKP-2001 confirmed for 2026-12-01 10:00 AM.',
    createdAt: '2026-11-28 11:15 AM',
    read: false,
  },
  {
    id: 'n-2',
    userEmail: 'ALL',
    type: 'civic_warning',
    message: 'Civic Notice: Strictly separate wet kitchen waste from dry plastics.',
    createdAt: '2026-11-28 08:00 AM',
    read: false,
  },
];

export const VENDORS_AND_CONTRACTS: {
  vendor: string;
  category: string;
  contractId: string;
  wardZone: string;
  validTill: string;
}[] = [
  {
    vendor: 'Karnataka Green Trucks Pvt Ltd',
    category: 'Truck Provider',
    contractId: 'CNT-BLR-01',
    wardZone: 'South & East Zones',
    validTill: '2027-06-30',
  },
  {
    vendor: 'Namma EcoHaul & Recycling',
    category: 'Recyclable Waste Worker',
    contractId: 'CNT-BLR-02',
    wardZone: 'Wards 150–180',
    validTill: '2027-03-31',
  },
  {
    vendor: 'Metro Bulky Lifters',
    category: 'Bulky Waste Worker',
    contractId: 'CNT-BLR-03',
    wardZone: 'All BBMP Wards',
    validTill: '2027-09-15',
  },
  {
    vendor: 'EcoBin & Compost Mart',
    category: 'Product Seller / Provider',
    contractId: 'CNT-BLR-04',
    wardZone: 'Bengaluru Urban',
    validTill: '2027-12-31',
  },
];
