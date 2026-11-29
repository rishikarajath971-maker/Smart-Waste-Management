import { useState } from 'react';
import type {
  UserAccount,
  Complaint,
  ServiceBooking,
  ScoreTicket,
  PlatformRules,
} from '../types';
import { BENGALURU_WARDS } from '../data/seedData';
import { OtpModal } from '../components/OtpModal';
import { ShieldCheck, BarChart3, Sliders, UserCog } from 'lucide-react';

interface AdminDashboardProps {
  user: UserAccount;
  allUsers: UserAccount[];
  complaints: Complaint[];
  bookings: ServiceBooking[];
  rules: PlatformRules;
  theme: 'light' | 'dark';
  onApproveUser: (userId: string, approved: boolean) => void;
  onUpdateRules: (rules: PlatformRules) => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
}

export function AdminDashboard({
  user,
  allUsers,
  complaints,
  bookings,
  rules,
  theme,
  onApproveUser,
  onUpdateRules,
  onUpdateProfile,
  onToggleTheme,
  onOpenAccountModal,
}: AdminDashboardProps) {
  const [page, setPage] = useState<'verify' | 'analytics' | 'rules' | 'settings'>('verify');

  const [prohibited, setProhibited] = useState(rules.prohibitedMaterials);
  const [warnings, setWarnings] = useState(rules.civicWarnings);
  const [chatbotNote, setChatbotNote] = useState(rules.chatbotAllowedNote);
  const [rulesSaved, setRulesSaved] = useState(false);

  const [editName, setEditName] = useState(user.name);
  const [editAddress, setEditAddress] = useState(user.address);
  const [pendingOtp, setPendingOtp] = useState<string | null>(null);

  const manageableAccounts = allUsers.filter((u) => ['driver', 'partner', 'govt_worker', 'clearing_staff'].includes(u.role));
  const activeTrucks = allUsers.filter((u) => u.role === 'driver' && u.gpsActive).length;
  const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const totalRevenue = bookings.filter((b) => b.paymentStatus === 'Paid').reduce((sum, b) => sum + b.amount, 0);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <button className={`btn ${page === 'verify' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('verify')}>
          <ShieldCheck size={16} /> 1. User & Role Verification
        </button>
        <button className={`btn ${page === 'analytics' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('analytics')}>
          <BarChart3 size={16} /> 2. Master Analytics
        </button>
        <button className={`btn ${page === 'rules' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('rules')}>
          <Sliders size={16} /> 3. Content & Rules
        </button>
        <button className={`btn ${page === 'settings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('settings')}>
          <UserCog size={16} /> 4. Settings & Profile
        </button>
      </div>

      {page === 'verify' ? (
        <div className="card">
          <h3>Approve & Manage Drivers, NGOs, Vendors & Government Workers</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
            {manageableAccounts.map((acc) => (
              <div
                key={acc.id}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <strong>{acc.name}</strong> ({acc.role.replace('_', ' ').toUpperCase()})
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {acc.email} • {acc.accountNumber}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                    {acc.approved ? 'Approved' : 'Pending Approval'}
                  </span>
                  <button
                    type="button"
                    className={`btn ${acc.approved ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => onApproveUser(acc.id, !acc.approved)}
                  >
                    {acc.approved ? 'Revoke' : 'Approve Account'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : page === 'analytics' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="grid-2">
            <div className="card">
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Bengaluru Ward Coverage</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem' }}>{Object.keys(BENGALURU_WARDS).length} Active Zones</div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Active GPS Waste Trucks</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem' }}>{activeTrucks} Live Now</div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Complaints (Open vs Resolved)</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem' }}>{openComplaints} Open / {resolvedComplaints} Resolved</div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Service Bookings & Paid Volume</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '0.2rem' }}>{bookings.length} Bookings (₹{totalRevenue})</div>
            </div>
          </div>
        </div>
      ) : page === 'rules' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateRules({
              prohibitedMaterials: prohibited,
              civicWarnings: warnings,
              chatbotAllowedNote: chatbotNote,
            });
            setRulesSaved(true);
          }}
          className="card"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
        >
          <h3>Content & Civic Rules Management</h3>
          <div>
            <label>Prohibited Materials Notice (shown during bookings)</label>
            <textarea rows={2} value={prohibited} onChange={(e) => setProhibited(e.target.value)} required />
          </div>
          <div>
            <label>Civic Warnings Banner (shown to Residents & Drivers)</label>
            <textarea rows={2} value={warnings} onChange={(e) => setWarnings(e.target.value)} required />
          </div>
          <div>
            <label>Chatbot Scope & Rule Policy</label>
            <input value={chatbotNote} onChange={(e) => setChatbotNote(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary">Publish Updated Rules</button>
          {rulesSaved && <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>Portal rules updated across all dashboards!</p>}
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
            <h4>Edit Admin Profile (OTP Verified)</h4>
            <div>
              <label>Admin Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label>Command Center Address</label>
              <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Verify OTP & Save</button>
          </form>
          {pendingOtp && (
            <OtpModal
              title="Verify Admin Profile Edit"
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