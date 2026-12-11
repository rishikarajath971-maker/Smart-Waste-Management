import { useState, useEffect } from 'react';
import type {
  UserAccount,
  Complaint,
  ServiceBooking,
  PlatformRules,
} from '../types';
import { generateCode } from '../utils/storage';
import { WASTE_CATEGORIES, HOUSEHOLD_WASTE_ITEMS, type WasteCategoryId } from '../data/segregationData';
import { BengaluruMap } from '../components/BengaluruMap';
import { WasteChatbot } from '../components/WasteChatbot';
import { SkeletonBox, ListSkeleton } from '../components/Skeleton';
import { OtpModal } from '../components/OtpModal';
import { SERVICE_RATES, type ServiceRateSpec } from '../data/serviceRates';
import { createUpiPaymentUri, DEMO_PARTNER_UPI_ID } from '../utils/payments';
import { QRCodeSVG } from 'qrcode.react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle,
  CreditCard,
  Award,
  Radio,
  MapPin,
  ClipboardList,
} from 'lucide-react';

interface ResidentDashboardProps {
  user: UserAccount;
  allUsers: UserAccount[];
  complaints: Complaint[];
  bookings: ServiceBooking[];
  rules: PlatformRules;
  deviceAccountCount: number;
  isDefaultAccount: boolean;
  theme: 'light' | 'dark';
  onAddComplaint: (c: Complaint) => void;
  onAddBooking: (b: ServiceBooking) => void;
  onCancelBooking: (id: string) => void;
  onPayBooking: (id: string) => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onUpdateResidentLocation: (updated: UserAccount) => void;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
  onSetDefaultAccount: () => void;
}

type ResidentTab = 'home' | 'segregation' | 'complaints' | 'services' | 'settings';

const TAB_ORDER: ResidentTab[] = ['home', 'segregation', 'complaints', 'services', 'settings'];

const SERVICE_RATE_KEY_BY_TILE: Record<
  ServiceBooking['serviceTile'],
  keyof typeof SERVICE_RATES
> = {
  'Bulky Waste Pickup': 'bulkyPickup',
  'Recyclable Pickup': 'recyclablePickup',
  'Apartment Bulk Pickup': 'apartmentBulk',
  'Cleaning & Waste System Services': 'premisesCleaning',
  'Eco Supplies & Bins': 'ecoSupplies',
};

const getServiceRate = (tile: ServiceBooking['serviceTile']): ServiceRateSpec =>
  SERVICE_RATES[SERVICE_RATE_KEY_BY_TILE[tile]];

export function ResidentDashboard({
  user,
  allUsers,
  complaints,
  bookings,
  rules,
  deviceAccountCount,
  isDefaultAccount,
  theme,
  onAddComplaint,
  onAddBooking,
  onCancelBooking,
  onPayBooking,
  onUpdateProfile,
  onUpdateResidentLocation,
  onToggleTheme,
  onOpenAccountModal,
  onSetDefaultAccount,
}: ResidentDashboardProps) {
  const [tab, setTab] = useState<ResidentTab>('home');
  const [loadingTab, setLoadingTab] = useState(false);
  const [segSearch, setSegSearch] = useState('');
  const [segFilter, setSegFilter] = useState<'all' | WasteCategoryId>('all');

  // Complaints state
  const [compSubTab, setCompSubTab] = useState<'new' | 'registered'>('new');
  const [cName, setCName] = useState(user.name);
  const [cPhone, setCPhone] = useState(user.phone);
  const [cAddress, setCAddress] = useState(user.address);
  const [cSubject, setCSubject] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cPhoto, setCPhoto] = useState<string | undefined>(undefined);
  const [expandedComplaintId, setExpandedComplaintId] = useState<string | null>(null);
  const [createdComplaintId, setCreatedComplaintId] = useState<string | null>(null);

  // Services & Marketplace (6 tiles)
  const [activeTile, setActiveTile] = useState<
    null | 'bulky' | 'ngos' | 'recyclable' | 'apartment' | 'cleaning' | 'marketplace'
  >(null);
  const [ngoSearch, setNgoSearch] = useState('');
  const [ngoPricingFilter, setNgoPricingFilter] = useState<'All' | 'Free' | 'Paid'>('All');
  const [selectedNgoId, setSelectedNgoId] = useState<string | null>(null);

  // Booking form fields
  const [bName, setBName] = useState(user.name);
  const [bPhone, setBPhone] = useState(user.phone);
  const [bAddress, setBAddress] = useState(user.address);
  const [bMaterials, setBMaterials] = useState('');
  const [bSlot1, setBSlot1] = useState('2026-12-03 10:00 AM');
  const [bSlot2, setBSlot2] = useState('2026-12-03 03:00 PM');
  const [bRecurring, setBRecurring] = useState('Wet waste daily; Dry waste Tue & Fri');
  const [showProhibitedWarning, setShowProhibitedWarning] = useState(false);
  const [lastBookingId, setLastBookingId] = useState<string | null>(null);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [homeLocationStatus, setHomeLocationStatus] = useState<string | null>(null);
  const [isSavingHomeLocation, setIsSavingHomeLocation] = useState(false);

  // Profile & OTP edit state
  const [editName, setEditName] = useState(user.name);
  const [editCallingName, setEditCallingName] = useState(user.callingName || '');
  const [editAddress, setEditAddress] = useState(user.address);
  const [editDriverName, setEditDriverName] = useState(user.assignedDriverName || '');
  const [editDriverEmail, setEditDriverEmail] = useState(user.assignedDriverEmail || '');
  const [pendingOtp, setPendingOtp] = useState<string | null>(null);

  const switchTab = (next: ResidentTab) => {
    setTab(next);
    setLoadingTab(true);
    setTimeout(() => setLoadingTab(false), 250);
  };

  // Connect directly to the top-left 3-dot drawer & top nav bar
  useEffect(() => {
    const handleDrawerNav = (e: Event) => {
      const custom = e as CustomEvent<{ index: number; label: string }>;
      const targetTab = TAB_ORDER[custom.detail?.index ?? 0];
      if (targetTab) {
        switchTab(targetTab);
      }
    };
    window.addEventListener('civic-nav-select', handleDrawerNav);
    return () => window.removeEventListener('civic-nav-select', handleDrawerNav);
  }, []);

  useEffect(() => {
    setCName(user.name);
    setCPhone(user.phone);
    setCAddress(user.address);
    setBName(user.name);
    setBPhone(user.phone);
    setBAddress(user.address);
    setEditName(user.name);
    setEditCallingName(user.callingName || '');
    setEditAddress(user.address);
    setEditDriverName(user.assignedDriverName || '');
    setEditDriverEmail(user.assignedDriverEmail || '');
  }, [user]);

  // Strictly match ONLY the resident's own linked driver (by email, or name if email is unset)
  const assignedDriver = user.assignedDriverEmail
    ? allUsers.find(
        (u) =>
          u.role === 'driver' &&
          u.email.toLowerCase() === user.assignedDriverEmail!.toLowerCase()
      )
    : user.assignedDriverName
      ? allUsers.find(
          (u) =>
            u.role === 'driver' &&
            u.name.toLowerCase() === user.assignedDriverName!.toLowerCase()
        )
      : undefined;
  const gpsIsOn = Boolean(assignedDriver?.gpsActive);

  const saveResidentHomeLocation = () => {
    if (!('geolocation' in navigator)) {
      setHomeLocationStatus('Location services are not supported by this browser.');
      return;
    }

    setIsSavingHomeLocation(true);
    setHomeLocationStatus('Requesting your location permission...');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const updatedAt = new Date().toLocaleString();
        onUpdateResidentLocation({
          ...user,
          residentLat: coords.latitude,
          residentLng: coords.longitude,
          residentLocationUpdatedAt: updatedAt,
        });
        setHomeLocationStatus(
          `Home location saved at ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}.`
        );
        setIsSavingHomeLocation(false);
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Allow location access in your browser to save it.'
            : error.code === error.POSITION_UNAVAILABLE
              ? 'Your location is currently unavailable. Try again when GPS is available.'
              : 'The location request timed out. Please try again.';
        setHomeLocationStatus(message);
        setIsSavingHomeLocation(false);
      },
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 15000 }
    );
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateCode('CMP');
    const item: Complaint = {
      id,
      authorEmail: user.email,
      authorRole: 'resident',
      name: cName,
      phone: cPhone,
      address: cAddress,
      subject: cSubject,
      description: cDesc,
      photoDataUrl: cPhoto,
      status: 'Open',
      createdAt: new Date().toLocaleString(),
    };
    onAddComplaint(item);
    setCreatedComplaintId(id);
    setCSubject('');
    setCDesc('');
    setCPhoto(undefined);
    setCompSubTab('registered');
  };

  const submitBooking = (tileLabel: ServiceBooking['serviceTile']) => {
    const amount = getServiceRate(tileLabel).baseRate;
    const id = generateCode('PKP');
    const booking: ServiceBooking = {
      id,
      serviceTile: tileLabel,
      residentEmail: user.email,
      residentName: bName,
      phone: bPhone,
      address: bAddress,
      materials: bMaterials || tileLabel,
      slot1: bSlot1,
      slot2: bSlot2,
      recurringSchedule: tileLabel === 'Apartment Bulk Pickup' ? bRecurring : undefined,
      status: 'Pending',
      paymentStatus: 'Unpaid',
      amount,
      createdAt: new Date().toLocaleString(),
    };
    onAddBooking(booking);
    setLastBookingId(id);
    setBMaterials('');
    setShowProhibitedWarning(false);
  };

  const myComplaints = complaints.filter((c) => c.authorEmail === user.email);
  const myBookings = bookings.filter((b) => b.residentEmail === user.email);
  const partnersList = allUsers.filter((u) => u.role === 'partner');
  const paymentPartner = partnersList.find((partner) => partner.serviceType === 'Paid');
  const paymentPartnerName =
    paymentPartner?.communityName || paymentPartner?.name || 'Demo Partner';
  const paymentPartnerUpiId = paymentPartner?.partnerUpiId || DEMO_PARTNER_UPI_ID;
  const checkoutBooking = myBookings.find((booking) => booking.id === payingBookingId);
  const checkoutQrValue = checkoutBooking
    ? createUpiPaymentUri(
        paymentPartnerUpiId,
        paymentPartnerName,
        checkoutBooking.amount,
        `Booking ${checkoutBooking.id}`
      )
    : null;

  const filteredNgos = partnersList.filter((p) => {
    const q = ngoSearch.toLowerCase();
    const matchesText =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.communityName || '').toLowerCase().includes(q);
    const matchesPricing = ngoPricingFilter === 'All' || p.serviceType === ngoPricingFilter;
    return matchesText && matchesPricing;
  });

  const startProfileSaveWithOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setPendingOtp(String(Math.floor(100000 + Math.random() * 900000)));
  };

  const renderBookingForm = (tileLabel: ServiceBooking['serviceTile'], isApartment = false) => {
    const rate = getServiceRate(tileLabel);
    return (
      <div className="card" style={{ marginTop: '1rem' }}>
        <h4>Book: {tileLabel}</h4>
        <div className="card" style={{ marginTop: '0.65rem', borderColor: 'var(--primary)' }}>
          <strong>Base rate: ₹{rate.baseRate.toLocaleString('en-IN')} — {rate.unitLabel}</strong>
          <p style={{ fontSize: '0.85rem', marginTop: '0.35rem' }}>
            <strong>Included:</strong> {rate.includedCapacity}
          </p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            <strong>Overage:</strong> {rate.overageRule}
          </p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            <strong>Accepted:</strong> {rate.acceptedItems}
          </p>
        </div>
        <div
          style={{
            marginTop: '0.65rem',
            padding: '0.75rem',
            borderRadius: '8px',
            border: '1px solid var(--alert)',
            backgroundColor: 'var(--bg-secondary)',
            fontSize: '0.85rem',
          }}
        >
          <strong>Prohibited Materials Notice:</strong> {rules.prohibitedMaterials}
          <div style={{ marginTop: '0.4rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
              onClick={() => setShowProhibitedWarning((v) => !v)}
            >
              {showProhibitedWarning ? 'Hide Cancel Option' : 'My item is prohibited — Cancel booking'}
            </button>
          </div>
          {showProhibitedWarning && (
            <div style={{ marginTop: '0.5rem', color: 'var(--alert)', fontWeight: 600 }}>
              Booking cancelled before submission because your items match prohibited materials.{' '}
              <button
                type="button"
                className="btn btn-alert"
                style={{ padding: '0.2rem 0.55rem', fontSize: '0.76rem', marginLeft: '0.4rem' }}
                onClick={() => {
                  setShowProhibitedWarning(false);
                  setActiveTile(null);
                }}
              >
                Confirm Cancel
              </button>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitBooking(tileLabel);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}
        >
          <div className="grid-2">
            <div>
              <label>Resident Name (Editable)</label>
              <input value={bName} onChange={(e) => setBName(e.target.value)} required />
            </div>
            <div>
              <label>Phone Number (Editable)</label>
              <input value={bPhone} onChange={(e) => setBPhone(e.target.value)} required />
            </div>
          </div>
          <div className="grid-2">
            <div>
              <label>Email ID (Editable)</label>
              <input type="email" defaultValue={user.email} required />
            </div>
            <div>
              <label>Address (Editable)</label>
              <input value={bAddress} onChange={(e) => setBAddress(e.target.value)} required />
            </div>
          </div>
          <div>
            <label>Materials Involved / Service Scope</label>
            <input
              value={bMaterials}
              onChange={(e) => setBMaterials(e.target.value)}
              placeholder="e.g., Old sofa, mattress, e-waste, cardboard..."
              required
            />
          </div>
          {isApartment && (
            <div>
              <label>Recurring Dates & Day-Wise Waste Schedule</label>
              <input value={bRecurring} onChange={(e) => setBRecurring(e.target.value)} required />
            </div>
          )}
          <div className="grid-2">
            <div>
              <label>Preferred Date & Time Slot 1</label>
              <input value={bSlot1} onChange={(e) => setBSlot1(e.target.value)} required />
            </div>
            <div>
              <label>Preferred Date & Time Slot 2</label>
              <input value={bSlot2} onChange={(e) => setBSlot2(e.target.value)} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Submit Booking Request (₹{rate.baseRate.toLocaleString('en-IN')})
          </button>
        </form>
      </div>
    );
  };

  const civicGradeValue = Math.min(5, Math.max(0, user.civicGrade ?? 4.5));
  const civicGradePct = Math.round((civicGradeValue / 5) * 100);
  const openComplaintsCount = myComplaints.filter((c) => c.status !== 'Resolved').length;
  const activePickupsCount = myBookings.filter((b) => b.status !== 'Cancelled').length;

  return (
    <div className="resident-console max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ paddingTop: '1.25rem', paddingBottom: '5.5rem' }}>
      {loadingTab ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <SkeletonBox height="260px" />
          <ListSkeleton rows={2} />
        </div>
      ) : tab === 'home' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* 4-Card Flat Bento Telemetry Strip */}
          <div className="telemetry-bento-grid">
            <div className="bento-stat-card">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Fleet Telemetry
                </div>
                <span
                  className="bento-icon-badge"
                  style={{
                    backgroundColor: gpsIsOn ? 'var(--primary-soft)' : 'var(--accent-soft)',
                    color: gpsIsOn ? 'var(--primary)' : 'var(--accent)',
                  }}
                >
                  <Radio size={15} />
                </span>
              </div>
              <div
                className="text-lg font-extrabold mt-2 flex items-center gap-2"
                style={{
                  color: gpsIsOn ? 'var(--primary)' : 'var(--accent)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <span
                  className={gpsIsOn ? 'telemetry-pulse-dot' : ''}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '999px',
                    backgroundColor: gpsIsOn ? 'var(--primary)' : 'var(--accent)',
                    flexShrink: 0,
                  }}
                />
                <span>{gpsIsOn ? 'LIVE ON ROUTE' : 'STANDBY / OFF'}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">
                {assignedDriver?.name || user.assignedDriverName || 'No driver linked'}
                {gpsIsOn && assignedDriver?.gpsWasteType ? ` • Collecting: ${assignedDriver.gpsWasteType}` : ''}
              </div>
            </div>

            <div className="bento-stat-card">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Assigned Zone
                </div>
                <span
                  className="bento-icon-badge"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  <MapPin size={15} />
                </span>
              </div>
              <div
                className="text-lg font-extrabold mt-2"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                Ward {user.wardNumber || '151'}
              </div>
              <div className="text-xs text-slate-500 mt-1 truncate">
                {user.address || 'Bengaluru'}
              </div>
            </div>

            <div className="bento-stat-card">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Civic Segregation
                </div>
                <span
                  className="bento-icon-badge"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <Award size={15} />
                </span>
              </div>
              <div
                className="text-lg font-extrabold mt-2"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {civicGradeValue.toFixed(1)}{' '}
                <span className="text-xs font-semibold text-slate-500">/ 5.0</span>
              </div>
              <div
                style={{
                  marginTop: '0.45rem',
                  height: '4px',
                  width: '100%',
                  borderRadius: '999px',
                  backgroundColor: 'var(--bg-subtle)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${civicGradePct}%`,
                    height: '100%',
                    borderRadius: '999px',
                    backgroundColor: 'var(--accent)',
                  }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-1.5">Verified household rating</div>
            </div>

            <div className="bento-stat-card">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Active Activity
                </div>
                <span
                  className="bento-icon-badge"
                  style={{
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    color: '#2563eb',
                  }}
                >
                  <ClipboardList size={15} />
                </span>
              </div>
              <div
                className="text-lg font-extrabold mt-2"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {openComplaintsCount} Open • {activePickupsCount} Pickups
              </div>
              <div className="text-xs text-slate-500 mt-1">Complaints &amp; service orders</div>
            </div>
          </div>

          {!assignedDriver && (
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', borderLeft: '3px solid var(--accent)' }}>
              <div style={{ fontSize: '0.86rem' }}>
                {!user.assignedDriverEmail && !user.assignedDriverName ? (
                  <>No driver linked yet. Enter your <strong>Assigned Driver Email / Name</strong> in Settings to track only your driver.</>
                ) : (
                  <>Linked to <strong>{user.assignedDriverName || user.assignedDriverEmail}</strong> — waiting for your driver to sign up or turn Live GPS ON.</>
                )}
              </div>
              <button type="button" className="btn btn-accent" style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }} onClick={() => switchTab('settings')}>
                Link / Edit Driver
              </button>
            </div>
          )}

          <div className="resident-map-frame">
            <BengaluruMap
              wardNumber={user.wardNumber}
              address={user.address}
              driverName={assignedDriver?.name || user.assignedDriverName}
              driverEmail={assignedDriver?.email || user.assignedDriverEmail}
              driverGpsActive={gpsIsOn}
              driverWasteType={gpsIsOn ? assignedDriver?.gpsWasteType : undefined}
              driverLat={assignedDriver?.gpsLat}
              driverLng={assignedDriver?.gpsLng}
              driverAccuracy={assignedDriver?.gpsAccuracy}
              driverUpdatedAt={assignedDriver?.gpsUpdatedAt}
              vehicleNumber={assignedDriver?.vehicleNumber}
              driverIsStationary={false}
              residentHomeLat={user.residentLat}
              residentHomeLng={user.residentLng}
              allowMyGps={false}
              heightClass="h-96"
            />
          </div>

          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="font-bold text-sm">Saved Home Coordinates</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {typeof user.residentLat === 'number' && typeof user.residentLng === 'number'
                  ? `${user.residentLat.toFixed(5)}, ${user.residentLng.toFixed(5)}${user.residentLocationUpdatedAt ? ` • Updated ${user.residentLocationUpdatedAt}` : ''}`
                  : 'Pin your exact home GPS coordinates for live ETA distance calculation.'}
              </p>
              {homeLocationStatus && (
                <p role="status" style={{ fontSize: '0.82rem', marginTop: '0.35rem', color: 'var(--primary)', fontWeight: 600 }}>
                  {homeLocationStatus}
                </p>
              )}
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={saveResidentHomeLocation}
              disabled={isSavingHomeLocation}
            >
              {isSavingHomeLocation ? 'Saving Location...' : 'Update Home GPS Pin'}
            </button>
          </div>
        </div>
      ) : tab === 'segregation' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ borderLeft: '5px solid var(--alert)' }}>
            <strong>Civic Warning:</strong> {rules.civicWarnings}
          </div>

          <div className="grid-2">
            {WASTE_CATEGORIES.map((cat) => (
              <div key={cat.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <h4>{cat.title}</h4>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '999px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    {cat.binColor}
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{cat.summary}</p>
                <p style={{ fontSize: '0.82rem', marginTop: '0.4rem' }}><strong>Prep Tip:</strong> {cat.prepTip}</p>
                <ul style={{ marginTop: '0.5rem', paddingLeft: '1.1rem', fontSize: '0.83rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  {cat.examples.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="card">
            <h4>Common Household Waste Lookup ({HOUSEHOLD_WASTE_ITEMS.length} Everyday Items)</h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: '0.75rem' }}>
              Search or filter the most commonly asked household items to see the exact bin and preparation rule.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem', alignItems: 'center' }}>
              <div style={{ flex: '1 1 240px', position: 'relative' }}>
                <input
                  value={segSearch}
                  onChange={(e) => setSegSearch(e.target.value)}
                  placeholder="Search item (e.g. milk packet, pizza box, coconut, battery, diaper)..."
                />
              </div>
              {(['all', 'wet', 'dry', 'hazardous', 'biomedical'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`btn ${segFilter === f ? 'btn-primary' : 'btn-outline'}`}
                  style={{ fontSize: '0.78rem', padding: '0.35rem 0.65rem' }}
                  onClick={() => setSegFilter(f)}
                >
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            <div className="grid-2">
              {HOUSEHOLD_WASTE_ITEMS.filter((entry) => {
                const matchesCat = segFilter === 'all' || entry.category === segFilter;
                const q = segSearch.trim().toLowerCase();
                const matchesSearch =
                  !q ||
                  entry.item.toLowerCase().includes(q) ||
                  entry.bin.toLowerCase().includes(q) ||
                  entry.keywords.some((kw) => kw.includes(q));
                return matchesCat && matchesSearch;
              }).map((entry, idx) => (
                <div key={idx} style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', fontSize: '0.84rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'start' }}>
                    <strong>{entry.item}</strong>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap', color: 'var(--primary)' }}>{entry.bin}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{entry.tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h4>How This Website Works</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              1) Track your assigned ward truck on <strong>Live Map</strong>. 2) Use the bottom-right <strong>Bin Helper Bot</strong> to check waste bin rules. 3) Log civic issues under <strong>Complaints</strong> with a unique ID. 4) Book bulky/recyclable/apartment pickups or browse NGOs under <strong>Services</strong>.
            </p>
          </div>
        </div>
      ) : tab === 'complaints' ? (
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <button className={`btn ${compSubTab === 'new' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setCompSubTab('new')}>
              New Complaint
            </button>
            <button className={`btn ${compSubTab === 'registered' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setCompSubTab('registered')}>
              Registered Complaints ({myComplaints.length})
            </button>
          </div>

          {createdComplaintId && (
            <div className="card" style={{ marginBottom: '1rem', borderColor: 'var(--primary)' }}>
              Complaint registered! Your unique Complaint ID is <strong>{createdComplaintId}</strong>.
            </div>
          )}

          {compSubTab === 'new' ? (
            <form onSubmit={handleComplaintSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3>Register a New Complaint</h3>
              <div className="grid-2">
                <div>
                  <label>Name (Editable)</label>
                  <input value={cName} onChange={(e) => setCName(e.target.value)} required />
                </div>
                <div>
                  <label>Login Role</label>
                  <input value="Resident" readOnly />
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <label>Phone Number (Editable)</label>
                  <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} required />
                </div>
                <div>
                  <label>Email ID (Editable)</label>
                  <input type="email" defaultValue={user.email} required />
                </div>
              </div>
              <div>
                <label>Address (Editable)</label>
                <input value={cAddress} onChange={(e) => setCAddress(e.target.value)} required />
              </div>
              <div>
                <label>Subject</label>
                <input value={cSubject} onChange={(e) => setCSubject(e.target.value)} placeholder="Short summary of the issue" required />
              </div>
              <div>
                <label>Description</label>
                <textarea rows={3} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Provide details and landmark..." required />
              </div>
              <div>
                <label>Photo Reference (Upload Image)</label>
                <input type="file" accept="image/*" onChange={handlePhotoChange} />
              </div>
              <button type="submit" className="btn btn-primary">
                Submit & Generate Complaint ID
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {myComplaints.length === 0 ? (
                <div className="card">No registered complaints yet.</div>
              ) : (
                myComplaints.map((c) => {
                  const isOpen = expandedComplaintId === c.id;
                  return (
                    <div key={c.id} className="card">
                      <button
                        type="button"
                        onClick={() => setExpandedComplaintId(isOpen ? null : c.id)}
                        style={{
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          color: 'var(--text)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '0.98rem',
                        }}
                      >
                        <div>
                          <strong>{c.id}</strong> — <span>{c.subject}</span>
                        </div>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>

                      {isOpen && (
                        <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.9rem' }}>
                          <p><strong>Status:</strong> {c.status}</p>
                          <p style={{ marginTop: '0.35rem' }}><strong>Description:</strong> {c.description}</p>
                          <p style={{ marginTop: '0.35rem' }}><strong>Address:</strong> {c.address}</p>
                          {c.photoDataUrl && (
                            <img
                              src={c.photoDataUrl}
                              alt="Complaint reference"
                              style={{ maxWidth: '260px', borderRadius: '8px', marginTop: '0.5rem', border: '1px solid var(--border)' }}
                            />
                          )}
                          <div style={{ marginTop: '0.65rem', padding: '0.6rem', borderRadius: '8px', backgroundColor: 'var(--bg-secondary)' }}>
                            <strong>Official Staff Reply:</strong> {c.staffReply || 'Awaiting response from Clearing Staff.'}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      ) : tab === 'services' ? (
        <div>
          {lastBookingId && (
            <div className="card" style={{ marginBottom: '1rem', borderColor: 'var(--primary)' }}>
              Booking created! Pickup ID: <strong>{lastBookingId}</strong>. Track it below under <strong>My Requests</strong>.
            </div>
          )}

          {/* 6 Interactive Service Tiles */}
          <div className="grid-3">
            <div className="interactive-tile" onClick={() => setActiveTile('bulky')}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">01 • On-Demand</div>
              <h4 className="font-bold mt-1">Bulky Waste Pickup</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Furniture, mattresses, and large appliances.
              </p>
              <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                ₹{SERVICE_RATES.bulkyPickup.baseRate.toLocaleString('en-IN')} — {SERVICE_RATES.bulkyPickup.unitLabel}
              </p>
            </div>
            <div className="interactive-tile" onClick={() => setActiveTile('ngos')}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">02 • Community</div>
              <h4 className="font-bold mt-1">NGOs Directory</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Search NGOs, communities, activities & free/paid info.
              </p>
              <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', color: 'var(--accent)', fontWeight: 700 }}>
                {partnersList.length} Verified Partners
              </p>
            </div>
            <div className="interactive-tile" onClick={() => setActiveTile('recyclable')}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">03 • Recovery</div>
              <h4 className="font-bold mt-1">Recyclable Pickup</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Paper, plastics, e-waste, and metal collection.
              </p>
              <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                ₹{SERVICE_RATES.recyclablePickup.baseRate.toLocaleString('en-IN')} — {SERVICE_RATES.recyclablePickup.unitLabel}
              </p>
            </div>
            <div className="interactive-tile" onClick={() => setActiveTile('apartment')}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">04 • RWA / Bulk</div>
              <h4 className="font-bold mt-1">Apartment Bulk Pickup</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Recurring schedules & day-wise waste plans for apartments.
              </p>
              <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                ₹{SERVICE_RATES.apartmentBulk.baseRate.toLocaleString('en-IN')} — {SERVICE_RATES.apartmentBulk.unitLabel}
              </p>
            </div>
            <div className="interactive-tile" onClick={() => setActiveTile('cleaning')}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600">05 • Sanitation</div>
              <h4 className="font-bold mt-1">Cleaning & Waste Systems</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Premises cleaning, hauling & waste system consultation.
              </p>
              <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                ₹{SERVICE_RATES.premisesCleaning.baseRate.toLocaleString('en-IN')} — {SERVICE_RATES.premisesCleaning.unitLabel}
              </p>
            </div>
            <div className="interactive-tile" onClick={() => setActiveTile('marketplace')}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">06 • Equipment</div>
              <h4 className="font-bold mt-1">Eco Supplies & Bins</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Color-coded bins, compost kits & eco add-ons.
              </p>
              <p style={{ fontSize: '0.84rem', marginTop: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                ₹{SERVICE_RATES.ecoSupplies.baseRate.toLocaleString('en-IN')} — {SERVICE_RATES.ecoSupplies.unitLabel}
              </p>
            </div>
          </div>

          {activeTile === 'bulky' && renderBookingForm('Bulky Waste Pickup')}
          {activeTile === 'recyclable' && renderBookingForm('Recyclable Pickup')}
          {activeTile === 'apartment' && renderBookingForm('Apartment Bulk Pickup', true)}
          {activeTile === 'cleaning' && renderBookingForm('Cleaning & Waste System Services')}
          {activeTile === 'marketplace' && renderBookingForm('Eco Supplies & Bins')}

          {activeTile === 'ngos' && (
            <div className="card" style={{ marginTop: '1rem' }}>
              <h4>Bengaluru NGOs & Community Directory</h4>
              <div className="grid-2" style={{ marginTop: '0.75rem', marginBottom: '0.85rem' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    value={ngoSearch}
                    onChange={(e) => setNgoSearch(e.target.value)}
                    placeholder="Search by NGO name, email, or community..."
                  />
                </div>
                <select value={ngoPricingFilter} onChange={(e) => setNgoPricingFilter(e.target.value as 'All' | 'Free' | 'Paid')}>
                  <option value="All">All Services (Free & Paid)</option>
                  <option value="Free">Free Services Only</option>
                  <option value="Paid">Paid Services Only</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {filteredNgos.map((ngo) => {
                  const open = selectedNgoId === ngo.id;
                  return (
                    <div key={ngo.id} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <strong>{ngo.name}</strong> • <span style={{ fontSize: '0.82rem' }}>{ngo.email}</span>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            Community: <strong>{ngo.communityName || 'Civic Community'}</strong>
                          </div>
                        </div>
                        <button type="button" className="btn btn-outline" style={{ padding: '0.3rem 0.65rem', fontSize: '0.8rem' }} onClick={() => setSelectedNgoId(open ? null : ngo.id)}>
                          {open ? 'Hide Details' : 'View Details'}
                        </button>
                      </div>
                      {open && (
                        <div style={{ marginTop: '0.65rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border)', fontSize: '0.86rem' }}>
                          <p><strong>Areas Served:</strong> {ngo.serviceAreas || ngo.address}</p>
                          <p style={{ marginTop: '0.25rem' }}><strong>Awareness & Cleanup Activities:</strong> {ngo.activities || 'Segregation drives & cleanups'}</p>
                          <p style={{ marginTop: '0.25rem' }}>
                            <strong>Service Notice:</strong> This NGO offers a <strong>{ngo.serviceType || 'Free'}</strong> service.
                          </p>
                          {ngo.serviceType === 'Paid' && (
                            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '0.75rem' }}>
                              <QRCodeSVG
                                value={createUpiPaymentUri(
                                  ngo.partnerUpiId || DEMO_PARTNER_UPI_ID,
                                  ngo.communityName || ngo.name
                                )}
                                size={120}
                                level="M"
                                title={`${ngo.name} payment QR`}
                              />
                              <div>
                                <strong>Partner Payment QR</strong>
                                <p>UPI ID: {ngo.partnerUpiId || DEMO_PARTNER_UPI_ID}</p>
                                <p style={{ color: 'var(--text-muted)' }}>
                                  {ngo.partnerUpiId === DEMO_PARTNER_UPI_ID
                                    ? 'Demo QR only — it cannot transfer real money.'
                                    : 'Scan with a UPI app and verify the payee before paying.'}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* My Requests Tracker + Payment Checkout */}
          <div className="card" style={{ marginTop: '1.25rem' }}>
            <h4>My Requests & Payment Checkout</h4>
            {myBookings.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>No service bookings yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
                {myBookings.map((b) => (
                  <div key={b.id} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <strong>{b.id}</strong> — {b.serviceTile} ({b.materials})
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Slots: {b.slot1} | {b.slot2} {b.confirmedSlot ? `• Confirmed: ${b.confirmedSlot}` : ''}
                        </div>
                        {b.priorNotice && (
                          <div style={{ fontSize: '0.82rem', color: 'var(--alert)', fontWeight: 600, marginTop: '0.25rem' }}>
                            Partner Notice: {b.priorNotice}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                          {b.status} • ₹{b.amount} ({b.paymentStatus})
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.4rem', justifyContent: 'flex-end' }}>
                          {b.paymentStatus === 'Unpaid' && b.status !== 'Cancelled' && (
                            <button type="button" className="btn btn-accent" style={{ padding: '0.28rem 0.6rem', fontSize: '0.78rem' }} onClick={() => setPayingBookingId(b.id)}>
                              <CreditCard size={13} /> Checkout
                            </button>
                          )}
                          {b.status !== 'Cancelled' && b.status !== 'Completed' && (
                            <button type="button" className="btn btn-alert" style={{ padding: '0.28rem 0.6rem', fontSize: '0.78rem' }} onClick={() => onCancelBooking(b.id)}>
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {payingBookingId && (
              <div className="card" style={{ marginTop: '0.85rem', borderColor: 'var(--primary)' }}>
                <strong>Payment Checkout for {payingBookingId}</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.35rem 0 0.65rem' }}>
                  Scan the partner QR for ₹{checkoutBooking?.amount.toLocaleString('en-IN')} to {paymentPartnerName}.
                </p>
                {checkoutQrValue && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    <QRCodeSVG
                      value={checkoutQrValue}
                      size={160}
                      level="M"
                      title={`Payment QR for ${paymentPartnerName}`}
                    />
                    <div>
                      <strong>{paymentPartnerName}</strong>
                      <p>UPI ID: {paymentPartnerUpiId}</p>
                      <p style={{ color: 'var(--alert)', fontWeight: 600 }}>
                        Demo checkout only. Scanning this placeholder QR will not transfer money.
                      </p>
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      onPayBooking(payingBookingId);
                      setPayingBookingId(null);
                    }}
                  >
                    <CheckCircle size={15} /> Mark Demo Payment as Paid
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => setPayingBookingId(null)}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab 5: Settings & Profile */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3>Resident Profile, Civic Grade & Device Account Settings</h3>
            <div className="grid-2" style={{ marginTop: '0.75rem' }}>
              <div>
                <p style={{ fontSize: '0.9rem' }}><strong>Assigned Account Number:</strong> {user.accountNumber}</p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}><strong>Accounts Logged In on Device:</strong> {deviceAccountCount}</p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  <strong>Default Account Status:</strong> {isDefaultAccount ? 'Yes (Default)' : 'Not Default'}
                </p>
              </div>
              <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                  <Award size={18} /> Resident Civic Grade
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.25rem' }}>
                  {(user.civicGrade ?? 4.5).toFixed(1)} / 5.0
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Rated collectively by Drivers & Support Staff on segregation, behavior & genuine complaints.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={onToggleTheme}>
                Theme: {theme === 'light' ? 'Light (Switch to Dark)' : 'Dark (Switch to Light)'}
              </button>
              <button type="button" className="btn btn-outline" onClick={onOpenAccountModal}>
                Open Account Switcher & Delete Options
              </button>
              {!isDefaultAccount && (
                <button type="button" className="btn btn-accent" onClick={onSetDefaultAccount}>
                  Set as Default Account
                </button>
              )}
            </div>
          </div>

          <form onSubmit={startProfileSaveWithOtp} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h4>Edit Saved Profile &amp; Assigned Driver (Requires Email OTP)</h4>
            <div>
              <label>Full Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label>Calling Name</label>
              <input value={editCallingName} onChange={(e) => setEditCallingName(e.target.value)} />
            </div>
            <div>
              <label>Address</label>
              <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required />
            </div>
            <div className="grid-2">
              <div>
                <label>Assigned Driver Name</label>
                <input value={editDriverName} onChange={(e) => setEditDriverName(e.target.value)} placeholder="e.g., Driver Full Name" />
              </div>
              <div>
                <label>Assigned Driver Email ID</label>
                <input type="email" value={editDriverEmail} onChange={(e) => setEditDriverEmail(e.target.value)} placeholder="driver@example.com" />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              Send OTP & Save Profile Changes
            </button>
          </form>

          {pendingOtp && (
            <OtpModal
              title="Confirm Profile Changes via Email OTP"
              email={user.email}
              otpCode={pendingOtp}
              onVerified={() => {
                onUpdateProfile({
                  ...user,
                  name: editName,
                  callingName: editCallingName,
                  address: editAddress,
                  assignedDriverName: editDriverName.trim() || undefined,
                  assignedDriverEmail: editDriverEmail.trim().toLowerCase() || undefined,
                });
                setPendingOtp(null);
              }}
              onClose={() => setPendingOtp(null)}
            />
          )}
        </div>
      )}

      <WasteChatbot onNavigateTab={(t) => switchTab(t === 'help' ? 'segregation' : t)} />
    </div>
  );
}