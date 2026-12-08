import { useEffect, useState } from 'react';
import type {
  UserAccount,
  DriverWasteType,
  Complaint,
  PlatformRules,
} from '../types';
import { generateCode } from '../utils/storage';
import { WASTE_CATEGORIES, HOUSEHOLD_WASTE_ITEMS } from '../data/segregationData';
import { OtpModal } from '../components/OtpModal';
import { BengaluruMap } from '../components/BengaluruMap';
import { ChevronDown, ChevronUp } from 'lucide-react';

const DRIVER_WASTE_TYPES: DriverWasteType[] = [
  'Wet Waste',
  'Dry Waste',
  'Hazardous / E-Waste',
  'Sanitary / Biomedical',
  'Mixed / General',
];

interface DriverDashboardProps {
  user: UserAccount;
  allUsers: UserAccount[];
  complaints: Complaint[];
  rules: PlatformRules;
  theme: 'light' | 'dark';
  onToggleDriverGps: (active: boolean, wasteType?: DriverWasteType) => void;
  onUpdateDriverWasteType: (wasteType: DriverWasteType) => void;
  onUpdateDriverLocation: (lat: number, lng: number, accuracy?: number) => void;
  onGradeResident: (residentEmail: string, score: number) => void;
  onAddComplaint: (c: Complaint) => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
}

type DriverPage = 'gps' | 'segregation' | 'complaints' | 'settings';
const DRIVER_PAGE_ORDER: DriverPage[] = ['gps', 'segregation', 'complaints', 'settings'];

export function DriverDashboard({
  user,
  allUsers,
  complaints,
  rules,
  theme,
  onToggleDriverGps,
  onUpdateDriverWasteType,
  onUpdateDriverLocation,
  onGradeResident,
  onAddComplaint,
  onUpdateProfile,
  onToggleTheme,
  onOpenAccountModal,
}: DriverDashboardProps) {
  const [page, setPage] = useState<DriverPage>('gps');
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [selectedWasteType, setSelectedWasteType] = useState<DriverWasteType>(
    user.gpsWasteType || 'Wet Waste'
  );

  useEffect(() => {
    const handleDrawerNav = (e: Event) => {
      const custom = e as CustomEvent<{ index: number }>;
      const targetPage = DRIVER_PAGE_ORDER[custom.detail?.index ?? 0];
      if (targetPage) {
        setPage(targetPage);
      }
    };
    window.addEventListener('civic-nav-select', handleDrawerNav);
    return () => window.removeEventListener('civic-nav-select', handleDrawerNav);
  }, []);

  // Continuous live GPS tracking for ANY driver when gpsActive is true
  useEffect(() => {
    if (!user.gpsActive) return;
    if (!('geolocation' in navigator)) {
      setGpsError('Geolocation is not supported by your browser.');
      onToggleDriverGps(false);
      return;
    }
    setGpsError(null);
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsError(null);
        onUpdateDriverLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      },
      (err) => {
        setGpsError(err.message || 'Location access denied. Please allow location permission in your browser.');
        onToggleDriverGps(false);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [user.gpsActive]);

  const handleGpsButtonClick = () => {
    if (user.gpsActive) {
      setGpsError(null);
      onToggleDriverGps(false);
      return;
    }
    if (!('geolocation' in navigator)) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setGpsError(null);
    onToggleDriverGps(true, selectedWasteType);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsError(null);
        onUpdateDriverLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
      },
      (err) => {
        setGpsError(err.message || 'Location access denied. Please allow location permission in your browser.');
        onToggleDriverGps(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const residents = allUsers.filter((u) => u.role === 'resident');
  const [selectedResidentEmail, setSelectedResidentEmail] = useState(residents[0]?.email || '');
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingSaved, setRatingSaved] = useState(false);

  // Driver complaints
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Profile edit
  const [editName, setEditName] = useState(user.name);
  const [editWard, setEditWard] = useState(user.assignedWard || '151');
  const [editAddress, setEditAddress] = useState(user.address);
  const [pendingOtp, setPendingOtp] = useState<string | null>(null);

  const driverComplaints = complaints.filter((c) => c.authorEmail === user.email);

  const handleDriverComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    onAddComplaint({
      id: generateCode('CMP'),
      authorEmail: user.email,
      authorRole: 'driver',
      name: user.name,
      phone: user.phone,
      address: user.address,
      subject,
      description: desc,
      status: 'Open',
      createdAt: new Date().toLocaleString(),
    });
    setSubject('');
    setDesc('');
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '1.25rem' }}>
      {page === 'gps' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3>
              Live Truck GPS Control ({user.assignedWard || user.address || 'Ward 151'})
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              Select the waste type you are collecting and turn live GPS tracking ON so residents can see both your vehicle&apos;s real-time location and the waste type on the map.
            </p>
            <div style={{ marginTop: '0.85rem', maxWidth: '340px' }}>
              <label>Waste Type Being Collected</label>
              <select
                value={user.gpsActive ? user.gpsWasteType || selectedWasteType : selectedWasteType}
                onChange={(e) => {
                  const nextType = e.target.value as DriverWasteType;
                  setSelectedWasteType(nextType);
                  if (user.gpsActive) {
                    onUpdateDriverWasteType(nextType);
                  }
                }}
              >
                {DRIVER_WASTE_TYPES.map((wt) => (
                  <option key={wt} value={wt}>
                    {wt}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
              <button
                type="button"
                className={`btn ${user.gpsActive ? 'btn-alert' : 'btn-primary'}`}
                style={{ padding: '0.8rem 1.4rem', fontSize: '1rem' }}
                onClick={handleGpsButtonClick}
              >
                {user.gpsActive ? 'Turn Live GPS OFF' : 'Turn Live GPS ON'}
              </button>
              <span style={{ fontWeight: 700 }}>
                Current Status: {user.gpsActive ? `GPS ACTIVE (${user.gpsWasteType || selectedWasteType})` : 'GPS OFF'}
              </span>
            </div>
            {user.gpsActive && typeof user.gpsLat === 'number' && typeof user.gpsLng === 'number' && (
              <p style={{ fontSize: '0.85rem', marginTop: '0.65rem', color: 'var(--text-muted)' }}>
                Live Vehicle Coordinates: <strong>{user.gpsLat.toFixed(5)}, {user.gpsLng.toFixed(5)}</strong>
                {typeof user.gpsAccuracy === 'number' ? ` (±${Math.round(user.gpsAccuracy)} m)` : ''} (Updated: {user.gpsUpdatedAt})
              </p>
            )}
            {gpsError && (
              <p style={{ fontSize: '0.85rem', marginTop: '0.65rem', color: 'var(--alert)' }}>
                GPS Error: {gpsError}
              </p>
            )}
          </div>

          <BengaluruMap
            wardNumber={user.assignedWard || '151'}
            address={user.address}
            driverGpsActive={Boolean(user.gpsActive)}
            driverWasteType={user.gpsActive ? user.gpsWasteType || selectedWasteType : undefined}
            driverIsStationary={false}
            driverName={user.name}
            driverLat={user.gpsLat}
            driverLng={user.gpsLng}
            driverAccuracy={user.gpsAccuracy}
            driverUpdatedAt={user.gpsUpdatedAt}
            vehicleNumber={user.vehicleNumber}
            allowMyGps={false}
            heightClass="h-72"
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedResidentEmail) return;
              onGradeResident(selectedResidentEmail, ratingScore);
              setRatingSaved(true);
            }}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          >
            <h4>Rate / Grade Resident on Waste Segregation & Behavior</h4>
            <div>
              <label>Select Resident</label>
              <select value={selectedResidentEmail} onChange={(e) => setSelectedResidentEmail(e.target.value)} disabled={residents.length === 0}>
                {residents.length === 0 ? (
                  <option value="">No residents registered yet</option>
                ) : (
                  residents.map((r) => (
                    <option key={r.id} value={r.email}>
                      {r.name} ({r.email}) — Current Grade: {(r.civicGrade ?? 4.5).toFixed(1)}/5
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label>Segregation & Civic Conduct Score (1 to 5)</label>
              <select value={ratingScore} onChange={(e) => setRatingScore(Number(e.target.value))}>
                <option value={5}>5 — Excellent Segregation & Cooperation</option>
                <option value={4}>4 — Good Segregation</option>
                <option value={3}>3 — Needs Minor Reminder</option>
                <option value={2}>2 — Mixed Waste / Poor Segregation</option>
                <option value={1}>1 — Repeated Violation</option>
              </select>
            </div>
            <button type="submit" className="btn btn-accent">Submit Resident Grade</button>
            {ratingSaved && <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>Resident Civic Grade updated!</p>}
          </form>
        </div>
      ) : page === 'segregation' ? (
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
                <p style={{ fontSize: '0.82rem', marginTop: '0.4rem' }}><strong>Collection Check:</strong> {cat.prepTip}</p>
                <ul style={{ marginTop: '0.5rem', paddingLeft: '1.1rem', fontSize: '0.83rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  {cat.examples.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="card">
            <h4>Common Household Items Reference ({HOUSEHOLD_WASTE_ITEMS.length} Items)</h4>
            <div className="grid-2" style={{ marginTop: '0.65rem' }}>
              {HOUSEHOLD_WASTE_ITEMS.map((entry, idx) => (
                <div key={idx} style={{ padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', fontSize: '0.83rem' }}>
                  <strong>{entry.item}</strong> → <span style={{ fontWeight: 700 }}>{entry.bin}</span>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{entry.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : page === 'complaints' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <form onSubmit={handleDriverComplaint} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h4>Register Driver Complaint (Blocked Roads / Non-Segregation / Vehicle Issue)</h4>
            <div>
              <label>Subject</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} required />
            </div>
            <div>
              <label>Description</label>
              <textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Submit Driver Complaint</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {driverComplaints.map((c) => {
              const open = expandedId === c.id;
              return (
                <div key={c.id} className="card">
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : c.id)}
                    style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text)', display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}
                  >
                    <span><strong>{c.id}</strong> — {c.subject}</span>
                    {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {open && (
                    <div style={{ marginTop: '0.65rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border)', fontSize: '0.88rem' }}>
                      <p><strong>Status:</strong> {c.status}</p>
                      <p>{c.description}</p>
                      <p style={{ marginTop: '0.35rem' }}><strong>Official Reply:</strong> {c.staffReply || 'Pending staff reply.'}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline" onClick={onToggleTheme}>
              Theme: {theme === 'light' ? 'Light' : 'Dark'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onOpenAccountModal}>
              Device Account Switcher
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPendingOtp(String(Math.floor(100000 + Math.random() * 900000)));
            }}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          >
            <h4>Edit Driver Profile &amp; Assigned Locality / Ward (OTP Required)</h4>
            <div>
              <label>Driver Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label>Assigned Ward Number or Locality Name</label>
              <input value={editWard} onChange={(e) => setEditWard(e.target.value)} placeholder="e.g., 151 or Koramangala" required />
            </div>
            <div>
              <label>Depot / Residential Address</label>
              <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Verify OTP & Save</button>
          </form>
          {pendingOtp && (
            <OtpModal
              title="Verify Driver Profile Edit"
              email={user.email}
              otpCode={pendingOtp}
              onVerified={() => {
                onUpdateProfile({ ...user, name: editName, assignedWard: editWard.trim(), address: editAddress });
                setPendingOtp(null);
              }}
              onClose={() => setPendingOtp(null)}
            />
          )}
        </div>
      )}
    </div>
  );
}