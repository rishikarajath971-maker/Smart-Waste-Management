import { useState } from 'react';
import type { UserAccount } from '../types';
import { X, Users, CheckCircle2, Star, Trash2, UserPlus } from 'lucide-react';

interface AccountModalProps {
  allUsers: UserAccount[];
  deviceAccountIds: string[];
  activeUserId: string;
  defaultUserId: string | null;
  onSwitchAccount: (userId: string) => void;
  onSetDefault: (userId: string) => void;
  onDeleteSavedAccount: (userId: string) => void;
  onDeleteAllAccounts: () => void;
  onAddNewAccount: () => void;
  onClose: () => void;
}

export function AccountModal({
  allUsers,
  deviceAccountIds,
  activeUserId,
  defaultUserId,
  onSwitchAccount,
  onSetDefault,
  onDeleteSavedAccount,
  onDeleteAllAccounts,
  onAddNewAccount,
  onClose,
}: AccountModalProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const savedUsers = allUsers.filter((u) => deviceAccountIds.includes(u.id));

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
      <div
        className="card"
        style={{
          maxWidth: '520px',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account switcher"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            color: 'var(--text)',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <Users size={22} />
          <h3>Device Account Switcher</h3>
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Accounts saved on this device: <strong>{savedUsers.length}</strong>
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
          {savedUsers.map((u) => {
            const isActive = u.id === activeUserId;
            const isDefault = u.id === defaultUserId;
            return (
              <div
                key={u.id}
                style={{
                  padding: '0.85rem',
                  borderRadius: '10px',
                  border: `1px solid ${isActive ? 'var(--primary)' : 'var(--border)'}`,
                  backgroundColor: 'var(--bg-secondary)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.5rem' }}>
                  <div>
                    <strong>{u.name}</strong>{' '}
                    <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                      ({u.role.replace('_', ' ').toUpperCase()})
                    </span>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {u.email} • {u.accountNumber}
                    </div>
                  </div>
                  {isDefault && (
                    <span
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '999px',
                        backgroundColor: 'var(--accent)',
                        color: '#121212',
                        fontWeight: 700,
                      }}
                    >
                      Default
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.7rem' }}>
                  {!isActive ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.82rem' }}
                      onClick={() => {
                        onSwitchAccount(u.id);
                        onClose();
                      }}
                    >
                      Switch Account
                    </button>
                  ) : (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircle2 size={15} /> Active Now
                    </span>
                  )}

                  {!isDefault && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '0.35rem 0.7rem', fontSize: '0.82rem' }}
                      onClick={() => onSetDefault(u.id)}
                    >
                      <Star size={14} /> Set Default
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-alert"
                    style={{ padding: '0.35rem 0.7rem', fontSize: '0.82rem' }}
                    onClick={() => setConfirmDeleteId(u.id)}
                  >
                    <Trash2 size={14} /> Delete Account
                  </button>
                </div>

                {confirmDeleteId === u.id && (
                  <div
                    style={{
                      marginTop: '0.7rem',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: '1px solid var(--alert)',
                      backgroundColor: 'var(--bg-main)',
                    }}
                  >
                    <p
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--alert)',
                        fontWeight: 600,
                        marginBottom: '0.5rem',
                      }}
                    >
                      Warning: This will permanently delete the account for {u.name} ({u.email}). Are you sure?
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-alert"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => {
                          onDeleteSavedAccount(u.id);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Yes, Delete Account
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-accent"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              onAddNewAccount();
              onClose();
            }}
          >
            <UserPlus size={16} /> Create or Sign Into Another Account
          </button>

          {!confirmDeleteAll ? (
            <button
              type="button"
              className="btn btn-alert"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setConfirmDeleteAll(true)}
            >
              <Trash2 size={16} /> Delete All Existing Logins
            </button>
          ) : (
            <div
              style={{
                padding: '0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--alert)',
                backgroundColor: 'var(--bg-secondary)',
              }}
            >
              <p style={{ fontSize: '0.82rem', color: 'var(--alert)', fontWeight: 600, marginBottom: '0.5rem' }}>
                Permanently delete all accounts and logins on this device?
              </p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-alert"
                  style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                  onClick={onDeleteAllAccounts}
                >
                  Yes, Delete All
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                  onClick={() => setConfirmDeleteAll(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}