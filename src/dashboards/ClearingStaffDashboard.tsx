import { useState } from 'react';
import type {
  Complaint,
  ServiceBooking,
  ScoreTicket,
  UserAccount,
} from '../types';
import { generateCode } from '../utils/storage';
import { OtpModal } from '../components/OtpModal';
import { ClipboardCheck, Award, UserCog } from 'lucide-react';

interface ClearingStaffDashboardProps {
  user: UserAccount;
  complaints: Complaint[];
  tickets: ScoreTicket[];
  theme: 'light' | 'dark';
  onReplyAndResolve: (complaintId: string, reply: string, resolve: boolean) => void;
  onRaiseScoreTicket: (ticket: ScoreTicket) => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onToggleTheme: () => void;
  onOpenAccountModal: () => void;
}

export function ClearingStaffDashboard({
  user,
  complaints,
  tickets,
  theme,
  onReplyAndResolve,
  onRaiseScoreTicket,
  onUpdateProfile,
  onToggleTheme,
  onOpenAccountModal,
}: ClearingStaffDashboardProps) {
  const [page, setPage] = useState<'assigned' | 'completed' | 'settings'>('assigned');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [ticketReason, setTicketReason] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  const [editName, setEditName] = useState(user.name);
  const [editAddress, setEditAddress] = useState(user.address);
  const [pendingOtp, setPendingOtp] = useState<string | null>(null);

  const assignedList = complaints.filter(
    (c) => (c.assignedToEmail === user.email || c.status === 'Open') && c.status !== 'Resolved'
  );
  const completedList = complaints.filter(
    (c) => c.status === 'Resolved' && (c.assignedToEmail === user.email || !c.assignedToEmail)
  );

  const autoScore = Math.min(100, 70 + completedList.length * 10);
  const myTickets = tickets.filter((t) => t.staffEmail === user.email);

  const handleRaiseTicket = (e: React.FormEvent) => {
    e.preventDefault();
    onRaiseScoreTicket({
      id: generateCode('SCR'),
      staffEmail: user.email,
      staffName: user.name,
      completedCount: completedList.length,
      autoScore,
      reason: ticketReason,
      status: 'Pending',
    });
    setTicketReason('');
    setTicketSent(true);
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <button className={`btn ${page === 'assigned' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('assigned')}>
          <ClipboardCheck size={16} /> 1. Assigned Complaints ({assignedList.length})
        </button>
        <button className={`btn ${page === 'completed' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('completed')}>
          <Award size={16} /> 2. Completed & Performance
        </button>
        <button className={`btn ${page === 'settings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage('settings')}>
          <UserCog size={16} /> 3. Settings & Profile
        </button>
      </div>

      {page === 'assigned' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h3>Assigned & Incoming Complaints</h3>
          {assignedList.length === 0 ? (
            <div className="card">No open or assigned complaints right now.</div>
          ) : (
            assignedList.map((c) => (
              <div key={c.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong>{c.id} — {c.subject}</strong>
                  <span>Status: <strong>{c.status}</strong></span>
                </div>
                <p style={{ fontSize: '0.9rem', marginTop: '0.4rem' }}>{c.description}</p>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Reported by: {c.name} ({c.phone}) • {c.address}
                </p>
                {c.photoDataUrl && (
                  <img src={c.photoDataUrl} alt="Evidence" style={{ maxWidth: '220px', borderRadius: '8px', marginTop: '0.5rem' }} />
                )}
                <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <input
                    value={replyText[c.id] ?? c.staffReply ?? ''}
                    onChange={(e) => setReplyText({ ...replyText, [c.id]: e.target.value })}
                    placeholder="Write official reply to resident..."
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => onReplyAndResolve(c.id, replyText[c.id] || 'Team inspecting site.', false)}
                    >
                      Send Reply Update
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onReplyAndResolve(c.id, replyText[c.id] || 'Waste cleared and resolved.', true)}
                    >
                      Reply & Mark Resolved
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : page === 'completed' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3>Performance Summary</h3>
            <p style={{ fontSize: '0.95rem', marginTop: '0.4rem' }}>
              Resolved Tickets: <strong>{completedList.length}</strong> • Auto-Calculated Performance Score: <strong>{autoScore} / 100</strong>
            </p>
          </div>

          <form onSubmit={handleRaiseTicket} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <h4>Request Manual Score Calculation (Ticket to Government Workers)</h4>
            <textarea
              rows={2}
              value={ticketReason}
              onChange={(e) => setTicketReason(e.target.value)}
              placeholder="Explain field work / special clearance needing manual score audit..."
              required
            />
            <button type="submit" className="btn btn-accent">Raise Manual Score Ticket</button>
            {ticketSent && <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>Ticket submitted to Government Workers!</p>}
          </form>

          {myTickets.length > 0 && (
            <div className="card">
              <h4>My Score Audit Tickets</h4>
              {myTickets.map((t) => (
                <div key={t.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.88rem' }}>
                  <strong>{t.id}</strong> — Status: <strong>{t.status}</strong> {t.finalScore ? `• Audited Score: ${t.finalScore}/100` : ''}
                </div>
              ))}
            </div>
          )}

          <div className="card">
            <h4>Completed Complaints ({completedList.length})</h4>
            {completedList.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>No completed tickets yet.</p>
            ) : (
              completedList.map((c) => (
                <div key={c.id} style={{ padding: '0.55rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                  <strong>{c.id}</strong> — {c.subject} (Reply: {c.staffReply})
                </div>
              ))
            )}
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
            <h4>Edit Profile (OTP Verification Required)</h4>
            <div>
              <label>Full Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
            </div>
            <div>
              <label>Office / Duty Address</label>
              <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Verify OTP & Save</button>
          </form>

          {pendingOtp && (
            <OtpModal
              title="Verify Profile Edit"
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