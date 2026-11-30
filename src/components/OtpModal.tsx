import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface OtpModalProps {
  title: string;
  email: string;
  otpCode: string;
  onVerified: () => void;
  onClose: () => void;
}

export function OtpModal({ title, email, otpCode, onVerified, onClose }: OtpModalProps) {
  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (entered.trim() === otpCode) {
      onVerified();
    } else {
      setError('Invalid 6-digit OTP. Please enter the code shown above.');
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div className="card" style={{ maxWidth: '420px', width: '100%', position: 'relative' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text)', cursor: 'pointer' }}
          title="Close"
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <ShieldCheck size={22} />
          <h3>{title}</h3>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Verification sent to <strong>{email}</strong>.
        </p>

        <div
          style={{
            padding: '0.6rem 0.8rem',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px dashed var(--border)',
            marginBottom: '1rem',
            fontSize: '0.9rem',
          }}
        >
          Verification OTP Code: <strong>{otpCode}</strong>
        </div>

        <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label>Enter 6-Digit OTP</label>
            <input
              type="text"
              maxLength={6}
              value={entered}
              onChange={(e) => {
                setEntered(e.target.value);
                setError('');
              }}
              placeholder="e.g. 482910"
              required
            />
          </div>
          {error && <p style={{ color: 'var(--alert)', fontSize: '0.85rem' }}>{error}</p>}
          <button type="submit" className="btn btn-primary">
            Verify & Continue
          </button>
        </form>
      </div>
    </div>
  );
}