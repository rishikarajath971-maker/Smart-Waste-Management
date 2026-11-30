import { useState } from 'react';
import type {
  UserAccount,
  Complaint,
  ServiceBooking,
  ScoreTicket,
} from '../types';
import { VENDORS_AND_CONTRACTS } from '../data/seedData';
import { OtpModal } from '../components/OtpModal';
import { UserCheck, Truck, FileText, UserCog } from 'lucide-react';

interface GovtWorkerDashboardProps {
  user: UserAccount;
  allUsers: UserAccount[];
  complaints: Complaint[];
  tickets: ScoreTicket[];
  theme: 'light' | 'dark';
  onAssignComplaint: (complaintId: string, staffEmail: string) => void;
  onAuditTicket: (ticketId: string, finalScore: number) => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
}

export function GovtWorkerDashboard({
  user,
  allUsers,
  complaints,
  tickets,
  theme,
  onAssignComplaint,
  onAuditTicket,
  onUpdateProfile,
  onToggleTheme,
  onOpenAccountModal,
}: GovtWorkerDashboardProps) {
  const [page, setPage] = useState<'assign' | 'workforce' | 'vendors' | 'settings'>('assign');
  const [selectedStaff, setSelectedStaff] = useState<Record<string, string>>({});
  const [manualScoreInput, setManualScoreInput] = useState<Record<string, string>>({});

  const [editName, setEditName] = useState(user.name);
  const [editAddress, setEditAddress] = useState(user.address);
  const [pendingOtp, setPendingOtp] = useState<string | null>(null);

  const clearingStaff = allUsers.filter((u) => u.role === 'clearing_staff');
  const drivers = allUsers.filter((u) => u.role === 'driver');
  const cleaningPartners = allUsers.filter((u) => u.role === 'partner');

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <button className={`btn ${page === 'assign' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('assign')}>
          <UserCheck size={16} /> 1. Assignment & Score Audits
        </button>
        <button className={`btn ${page === 'workforce' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('workforce')}>
          <Truck size={16} /> 2. Workforce & Fleet
        </button>
        <button className={`btn ${page === 'vendors' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('vendors')}>
          <FileText size={16} /> 3. Vendors & Contracts
        </button>
        <button className={`btn ${page === 'settings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('settings')}>
          <UserCog size={16} /> 4. Settings & Profile
        </button>
      </div>

      {page === 'assign' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3>Assign Incoming Complaints to Clearing Staff</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
              {complaints.map((c) => (
                <div key={c.id} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
                  <strong>{c.id}</strong> — {c.subject} (Status: <strong>{c.status}</strong>)
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0.25rem 0 0.5rem' }}>
                    Assigned to: {c.assignedToEmail || 'Unassigned'}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <select
                      style={{ maxWidth: '280px' }}
                      value={selectedStaff[c.id] || clearingStaff[0]?.email || ''}
                      onChange={(e) => setSelectedStaff({ ...selectedStaff, [c.id]: e.target.value })}
                    >
                      {clearingStaff.map((s) => (
                        <option key={s.id} value={s.email}>{s.name} ({s.email})</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        const staffEmail = selectedStaff[c.id] || clearingStaff[0]?.email;
                        if (staffEmail) onAssignComplaint(c.id, staffEmail);
                      }}
                      disabled={clearingStaff.length === 0}
                    >
                      Assign Staff
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Manual Score Calculation Tickets</h3>
            {tickets.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>No manual score audit tickets pending.</p>
            ) : (
              tickets.map((t) => (
                <div key={t.id} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', marginTop: '0.6rem' }}>
                  <strong>{t.id}</strong> — {t.staffName} (Auto Score: {t.autoScore})
                  <p style={{ fontSize: '0.85rem', margin: '0.3rem 0' }}>Reason: {t.reason}</p>
                  {t.status === 'Pending' ? (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        type="number"
                        style={{ maxWidth: '130px' }}
                        placeholder="Final score"
                        value={manualScoreInput[t.id] || '92'}
                        onChange={(e) => setManualScoreInput({ ...manualScoreInput, [t.id]: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn btn-accent"
                        onClick={() => onAuditTicket(t.id, Number(manualScoreInput[t.id] || 92))}
                      >
                        Approve Audited Score
                      </button>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Audited Final Score: {t.finalScore} / 100</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : page === 'workforce' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h4>Complaint Clearing Staff</h4>
            {clearingStaff.map((s) => (
              <div key={s.id} style={{ padding: '0.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                <strong>{s.name}</strong> • {s.email} • {s.phone}
              </div>
            ))}
          </div>
          <div className="card">
            <h4>Waste Truck Drivers & Assigned Bengaluru Wards</h4>
            {drivers.map((d) => (
              <div key={d.id} style={{ padding: '0.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                <strong>{d.name}</strong> • Ward <strong>{d.assignedWard || '151'}</strong> • GPS: <strong>{d.gpsActive ? 'ON' : 'OFF'}</strong> • {d.phone}
              </div>
            ))}
          </div>
          <div className="card">
            <h4>Cleaning & Waste Service Workers / Partners</h4>
            {cleaningPartners.map((p) => (
              <div key={p.id} style={{ padding: '0.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                <strong>{p.name}</strong> ({p.partnerCategory || 'Service'}) • Areas: {p.serviceAreas || p.address}
              </div>
            ))}
          </div>
        </div>
      ) : page === 'vendors' ? (
        <div className="card">
          <h3>Vendors & Signed BBMP Contracts Registry</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
            {VENDORS_AND_CONTRACTS.map((v) => (
              <div key={v.contractId} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
                <strong>{v.vendor}</strong> — <span style={{ fontWeight: 600 }}>{v.category}</span>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Contract ID: {v.contractId} • Zone: {v.wardZone} • Valid Till: {v.validTill}
                </div>
              </div>
            ))}
          </div>
        </div>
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
            <h4>Edit Government Worker Profile (OTP Verified)</h4>
            <div>
              <label>Full Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label>Department Address</label>
              <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Verify OTP & Save</button>
          </form>
          {pendingOtp && (
            <OtpModal
              title="Verify Government Worker Profile Edit"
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