export type UserRole =
  | 'resident'
  | 'clearing_staff'
  | 'govt_worker'
  | 'driver'
  | 'admin'
  | 'partner';

export type DriverWasteType =
  | 'Wet Waste'
  | 'Dry Waste'
  | 'Hazardous / E-Waste'
  | 'Sanitary / Biomedical'
  | 'Mixed / General';

export interface UserAccount {
  id: string;
  accountNumber: string;
  role: UserRole;
  email: string;
  password: string;
  name: string;
  callingName?: string;
  phone: string;
  address: string;
  wardNumber?: string;
  assignedDriverName?: string;
  assignedDriverEmail?: string;
  assignedWard?: string;
  gpsActive?: boolean;
  gpsWasteType?: DriverWasteType;
  gpsLat?: number;
  gpsLng?: number;
  gpsAccuracy?: number;
  gpsUpdatedAt?: string;
  vehicleNumber?: string;
  residentLat?: number;
  residentLng?: number;
  residentLocationUpdatedAt?: string;
  approved: boolean;
  civicGrade?: number;
  gradeCount?: number;
  communityName?: string;
  serviceAreas?: string;
  activities?: string;
  serviceType?: 'Free' | 'Paid';
  partnerCategory?: 'NGO' | 'Bulky Waste' | 'Recyclable' | 'Cleaning Services';
  partnerUpiId?: string;
}

export interface NotificationItem {
  id: string;
  userEmail: string;
  type:
    | 'gps_on'
    | 'complaint_reply'
    | 'pickup_confirmed'
    | 'prohibited_notice'
    | 'password_reset'
    | 'civic_warning';
  message: string;
  createdAt: string;
  read: boolean;
}

export interface Complaint {
  id: string;
  authorEmail: string;
  authorRole: UserRole;
  name: string;
  phone: string;
  address: string;
  subject: string;
  description: string;
  photoDataUrl?: string;
  status: 'Open' | 'Assigned' | 'Resolved';
  assignedToEmail?: string;
  staffReply?: string;
  createdAt: string;
}

export interface ServiceBooking {
  id: string;
  serviceTile:
    | 'Bulky Waste Pickup'
    | 'Recyclable Pickup'
    | 'Apartment Bulk Pickup'
    | 'Cleaning & Waste System Services'
    | 'Eco Supplies & Bins';
  residentEmail: string;
  residentName: string;
  phone: string;
  address: string;
  materials: string;
  slot1: string;
  slot2: string;
  confirmedSlot?: string;
  recurringSchedule?: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  paymentStatus: 'Unpaid' | 'Paid';
  amount: number;
  priorNotice?: string;
  createdAt: string;
}

export interface ScoreTicket {
  id: string;
  staffEmail: string;
  staffName: string;
  completedCount: number;
  autoScore: number;
  reason: string;
  status: 'Pending' | 'Audited';
  finalScore?: number;
}

export interface PlatformRules {
  prohibitedMaterials: string;
  civicWarnings: string;
  chatbotAllowedNote: string;
}