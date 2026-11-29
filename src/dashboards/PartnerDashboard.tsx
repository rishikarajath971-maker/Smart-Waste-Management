import { useState } from 'react';
import type {
  UserAccount,
  ServiceBooking,
} from '../types';
import { OtpModal } from '../components/OtpModal';
import { PackageCheck, Building2, UserCog } from 'lucide-react';

interface PartnerDashboardProps {
  user: UserAccount;
  bookings: ServiceBooking[];
  theme: 'light' | 'dark';
  onConfirmSlot: (bookingId: string, chosenSlot: string) => void;
  onIssuePriorNotice: (bookingId: string, notice: string) => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
}

export function PartnerDashboard({
  user,
  bookings,
  theme,
  onConfirmSlot,
  onIssuePriorNotice,
  onUpdateProfile,
  onToggleTheme,
  onOpenAccountModal,
}: PartnerDashboardProps) {
  const [page, setPage] = useState<'requests' | 'public' | 'settings'>('requests');
  const [noticeText, setNoticeText] = useState<Record<string, string>>({});

  // Public profile fields
  const [communityName, setCommunityName] = useState(user.communityName || '');
  const [serviceAreas, setServiceAreas] = useState(user.serviceAreas || '');
  const [activities, setActivities] = useState(user.activities || '');
  const [serviceType, setServiceType] = useState<'Free' | 'Paid'>(user.serviceType || 'Free');
  const [publicSaved, setPublicSaved] = useState(false);

  // Account profile edit
  const [editName, setEditName] = useState(user.name);
  const [editAddress, setEditAddress] = useState(user.address);
  const [pendingOtp, setPendingOtp] = useState<string | null>(null);

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <button className={`btn ${page === 'requests' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('requests')}>
          <PackageCheck size={16} /> 1. Incoming Requests & Orders ({bookings.length})
        </button>
        <button className={`btn ${page === 'public' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('public')}>
          <Building2 size={16} /> 2. Public Profile
        </button>
        <button className={`btn ${page === 'settings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('settings')}>
          <UserCog size={16} /> 3. Settings & Profile
        </button>
      </div>

      {page === 'requests' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3>Resident Pickup Requests & Orders</h3>
          {bookings.length === 0 ? (
            <div className="card">No incoming resident pickup requests yet.</div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong>{b.id} — {b.serviceTile}</strong>
                  <span>Status: <strong>{b.status}</strong></span>
                </div>
                <p style={{ fontSize: '0.88rem', marginTop: '0.3rem' }}>
                  Resident: {b.residentName} ({b.phone}) • {b.address}
                </p>
                <p style={{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
                  Materials: <strong>{b.materials}</strong>
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.65rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontSize: '0.82rem' }}
                    onClick={() => onConfirmSlot(b.id, b.slot1)}
                  >
                    Confirm Slot 1 ({b.slot1})
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent"
                    style={{ fontSize: '0.82rem' }}
                    onClick={() => onConfirmSlot(b.id, b.slot2)}
                  >
                    Confirm Slot 2 ({b.slot2})
                  </button>
                </div>

                {b.confirmedSlot && (
                  <p style={{ fontSize: '0.84rem', fontWeight: 700, marginTop: '0.4rem' }}>
                    Confirmed Slot: {b.confirmedSlot}
                  </p>
                )}

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem' }}>
                  <input
                    value={noticeText[b.id] ?? b.priorNotice ?? ''}
                    onChange={(e) => setNoticeText({ ...noticeText, [b.id]: e.target.value })}
                    placeholder="Issue prior notice if any material is unacceptable..."
                  />
                  <button
                    type="button"
                    className="btn btn-alert"
                    onClick={() => onIssuePriorNotice(b.id, noticeText[b.id] || 'Please exclude prohibited items before pickup.')}
                  >
                    Send Notice
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : page === 'public' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({
              ...user,
              communityName,
              serviceAreas,
              activities,
              serviceType,
            });
            setPublicSaved(true);
          }}
          className="card"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
        >
          <h3>Public NGO / Service Partner Profile</h3>
          <div>
            <label>Community / Organization Name</label>
            <input value={communityName} onChange={(e) => setCommunityName(e.target.value)} required />
          </div>
          <div>
            <label>Bengaluru Service Locations / Wards</label>
            <input value={serviceAreas} onChange={(e) => setServiceAreas(e.target.value)} required />
          </div>
          <div>
            <label>Awareness, Cleanup & Recycling Activities</label>
            <textarea rows={2} value={activities} onChange={(e) => setActivities(e.target.value)} required />
          </div>
          <div>
            <label>Service Type Notice (Free or Paid)</label>
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value as 'Free' | 'Paid')}>
              <option value="Free">Free Service</option>
              <option value="Paid">Paid Service</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Save Public Profile</button>
          {publicSaved && <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>Public directory listing updated!</p>}
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline" onClick={onToggleTheme}>Theme: {theme}</button>
            <button type="button" className="btn btn-outline" onClick={onOpenAccountModal}>Device Account Switcher</button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPendingOtp(String(Math.floor(100000 + Math.random() * 900000)));
            }}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
          >
            <h4>Edit Partner Account Profile (OTP Verified)</h4>
            <div>
              <label>Organization / Contact Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label>Base Address</label>
              <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Verify OTP & Save</button>
          </form>
          {pendingOtp && (
            <OtpModal
              title="Verify Partner Profile Edit"
              email={user.email}
              otpCode={pendingOtp}
              onVerified={() => {
                onUpdateProfile({ ...user, name: editName, address: editAddress });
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