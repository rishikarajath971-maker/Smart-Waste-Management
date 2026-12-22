import { useState } from 'react';
import type { UserAccount, UserRole } from './types';
import { generateCode } from './utils/storage';
import { OtpModal } from './components/OtpModal';
import { signUpWithSupabase, signInWithSupabase } from './utils/authApi';
import { insertUserProfile, fetchProfileByEmail } from './utils/usersApi';
import { SvgCaptcha, createCaptchaChallenge } from './components/SvgCaptcha';
import { Shield, LogIn, UserPlus, Trash2, ChevronDown, ChevronUp, MapPin, CheckCircle2, Truck } from 'lucide-react';

interface AuthScreenProps {
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterSuccess: (newUser: UserAccount) => void;
  onDeleteUser: (userId: string) => void;
  onDeleteAllUsers: () => void;
}

export function AuthScreen({ users, onLoginSuccess, onRegisterSuccess, onDeleteUser, onDeleteAllUsers }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  // Login state
  const [loginRole, setLoginRole] = useState<UserRole>('resident');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);

  // Sign-up step state: 1 = Email & OTP, 2 = Password, Captcha, Terms & Role, 3 = Role Onboarding
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [password, setPassword] = useState('');
  const [captchaChallenge, setCaptchaChallenge] = useState(() => createCaptchaChallenge());
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [role, setRole] = useState<UserRole>('resident');
  const [supportSubRole, setSupportSubRole] = useState<'clearing_staff' | 'govt_worker'>('clearing_staff');

  // Onboarding fields
  const [name, setName] = useState('');
  const [callingName, setCallingName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [wardNumber, setWardNumber] = useState('151');
  const [assignedDriverName, setAssignedDriverName] = useState('');
  const [assignedDriverEmail, setAssignedDriverEmail] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [communityName, setCommunityName] = useState('');
  const [serviceAreas, setServiceAreas] = useState('Koramangala, HSR Layout');
  const [activities, setActivities] = useState('Community cleanups & segregation awareness');
  const [serviceType, setServiceType] = useState<'Free' | 'Paid'>('Free');
  const [partnerUpiId, setPartnerUpiId] = useState('');
  const [partnerCategory, setPartnerCategory] = useState<'NGO' | 'Bulky Waste' | 'Recyclable' | 'Cleaning Services'>('NGO');
  const [signupError, setSignupError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  if (isLoggingIn) return;
  setIsLoggingIn(true);
  try {
    const emailInput = loginEmail.trim().toLowerCase();

    // 1. Try the real Supabase login first
    const { ok } = await signInWithSupabase(emailInput, loginPassword);
    if (ok) {
      const profile = await fetchProfileByEmail(emailInput);
      if (profile) {
        if (profile.role !== loginRole) {
          setLoginError('This account is registered under a different role. Please select the correct role.');
          return;
        }
        if (!profile.approved && profile.role !== 'resident') {
          setLoginError('Your account is pending Admin approval.');
          return;
        }
        setLoginError('');
        onLoginSuccess(profile);
        return;
      }
    }

    // 2. Fall back to the old local accounts
    const found = users.find(
      (u) =>
        u.email.trim().toLowerCase() === emailInput &&
        u.password === loginPassword &&
        u.role === loginRole
    );
    if (!found) {
      setLoginError('Invalid email, password, or selected role. Please check your credentials or sign up.');
      return;
    }
    if (!found.approved && found.role !== 'resident') {
      setLoginError('Your account is pending Admin approval.');
      return;
    }
    setLoginError('');
    onLoginSuccess(found);
  } finally {
    setIsLoggingIn(false);
  }
};

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setSignupError('Please enter a valid email address.');
      return;
    }
    setSignupError('');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setShowOtpModal(true);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpVerified) {
      setSignupError('Please verify your Email OTP first.');
      return;
    }
    if (password.length < 6) {
      setSignupError('Password must be at least 6 characters.');
      return;
    }
    if (captchaAnswer.trim() !== captchaChallenge.code) {
      setCaptchaAnswer('');
      setCaptchaChallenge(createCaptchaChallenge());
      setSignupError('Incorrect captcha digits. Please try the new captcha.');
      return;
    }
    if (!termsAccepted) {
      setSignupError('You must accept the Terms and Conditions to continue.');
      return;
    }
    setSignupError('');
    setStep(3);
  };

  const finalRole: UserRole = role === ('clearing_staff' as UserRole) ? supportSubRole : role;

  const handleCompleteSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSigningUp) return;
    if (finalRole === 'admin') {
      setSignupError('Admin accounts cannot be created via sign up.');
      return;
    }
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setSignupError('Please fill in Name, Phone Number, and Address.');
      return;
    }
    if (finalRole === 'partner' && serviceType === 'Paid' && !partnerUpiId.trim()) {
      setSignupError('Please enter a UPI ID for your paid partner service.');
      return;
    }

    setIsSigningUp(true);
    try {
      setSignupError('');
      const { id: authId, error: authError } = await signUpWithSupabase(
        email.trim().toLowerCase(),
        password
      );
      if (authError || !authId) {
        setSignupError(authError ?? 'Could not create the account. Please try again.');
        return;
      }

      const prefixMap: Record<UserRole, string> = {
        resident: 'BLR-RES',
        clearing_staff: 'BLR-CLR',
        govt_worker: 'BLR-GOV',
        driver: 'BLR-DRV',
        admin: 'BLR-ADM',
        partner: 'BLR-PRT',
      };

      const newUser: UserAccount = {
        id: authId,
        accountNumber: generateCode(prefixMap[finalRole]),
        role: finalRole,
        email: email.trim().toLowerCase(),
        password,
        name: name.trim(),
        callingName: callingName.trim() || name.trim().split(' ')[0],
        phone: phone.trim(),
        address: address.trim(),
        wardNumber: finalRole === 'resident' ? wardNumber : undefined,
        assignedDriverName: finalRole === 'resident' && assignedDriverName.trim() ? assignedDriverName.trim() : undefined,
        assignedDriverEmail: finalRole === 'resident' && assignedDriverEmail.trim() ? assignedDriverEmail.trim().toLowerCase() : undefined,
        assignedWard: finalRole === 'driver' ? wardNumber : undefined,
        vehicleNumber: finalRole === 'driver' && vehicleNumber.trim() ? vehicleNumber.trim() : undefined,
        gpsActive: finalRole === 'driver' ? false : undefined,
        approved: finalRole === 'resident',
        civicGrade: finalRole === 'resident' ? 4.5 : undefined,
        gradeCount: finalRole === 'resident' ? 1 : undefined,
        communityName: finalRole === 'partner' ? communityName || name.trim() : undefined,
        serviceAreas: finalRole === 'partner' ? serviceAreas : undefined,
        activities: finalRole === 'partner' ? activities : undefined,
        serviceType: finalRole === 'partner' ? serviceType : undefined,
        partnerCategory: finalRole === 'partner' ? partnerCategory : undefined,
        partnerUpiId: finalRole === 'partner' ? partnerUpiId.trim() || undefined : undefined,
      };

      const saved = await insertUserProfile(newUser);
      if (!saved) {
        setSignupError('Account created, but the profile could not be saved. Check the console.');
        return;
      }
      if (!newUser.approved && newUser.role !== 'resident') {
        setMode('login');
        setStep(1);
        setOtpVerified(false);
        setPassword('');
        setCaptchaAnswer('');
        setCaptchaChallenge(createCaptchaChallenge());
        setTermsAccepted(false);
        setLoginRole(newUser.role);
        setLoginEmail(newUser.email);
        setLoginPassword('');
        setLoginError('Account created, but it is pending Admin approval. You cannot use this account until an Admin approves it.');
        onRegisterSuccess(newUser);
        return;
      }
      onRegisterSuccess(newUser);
    } finally {
      setIsSigningUp(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.6rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    fontSize: '0.9rem',
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.35rem',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
        backgroundColor: '#f2f0e8',
        color: '#151b22',
      }}
    >
      {/* Civic access panel */}
      <div
        style={{
          backgroundColor: '#fbfaf6',
          borderRight: '1px solid #d8d4c8',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '2.5rem clamp(1.5rem, 5vw, 4rem)',
        }}
      >
        <div style={{ maxWidth: '420px', width: '100%', margin: '0 auto' }}>
          {/* Brand Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.75rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '4px',
                backgroundColor: '#123f3a',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Shield size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0F172A', lineHeight: 1.2 }}>
                NammaBin
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                Smart Waste & Fleet Operations
              </div>
            </div>
          </div>

          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.35rem' }}>
            {mode === 'login' ? 'Sign in to your workspace' : 'Create a civic account'}
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748B', marginBottom: '1.5rem' }}>
            {mode === 'login'
              ? 'Select your operational role and enter your credentials.'
              : 'Complete verification to access ward tracking and civic tools.'}
          </p>

          {/* Segmented Tab Switcher */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              backgroundColor: '#F1F5F9',
              padding: '4px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              marginBottom: '1.5rem',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setLoginError('');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.5rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: mode === 'login' ? '#FFFFFF' : 'transparent',
                color: mode === 'login' ? '#0F172A' : '#64748B',
                boxShadow: mode === 'login' ? '0 1px 2px rgba(15, 23, 42, 0.08)' : 'none',
              }}
            >
              <LogIn size={15} /> Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setSignupError('');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.5rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: mode === 'signup' ? '#FFFFFF' : 'transparent',
                color: mode === 'signup' ? '#0F172A' : '#64748B',
                boxShadow: mode === 'signup' ? '0 1px 2px rgba(15, 23, 42, 0.08)' : 'none',
              }}
            >
              <UserPlus size={15} /> Register
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Operational Role</label>
                <select value={loginRole} onChange={(e) => setLoginRole(e.target.value as UserRole)} style={inputStyle}>
                  <option value="resident">Resident</option>
                  <option value="clearing_staff">Support Staff — Complaint Clearing Staff</option>
                  <option value="govt_worker">Support Staff — Government Worker</option>
                  <option value="driver">Waste Truck Driver</option>
                  <option value="admin">Admin</option>
                  <option value="partner">Service & NGO Partner (Others)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@blr.in"
                  style={inputStyle}
                  required
                />
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  style={inputStyle}
                  required
                />
              </div>
              {loginError && (
                <div
                  style={{
                    padding: '0.6rem 0.75rem',
                    borderRadius: '6px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    fontSize: '0.82rem',
                  }}
                >
                  {loginError}
                </div>
              )}
              <button
                type="submit"
                disabled={isLoggingIn}
                style={{
                  width: '100%',
                  padding: '0.68rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#0F766E',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                  opacity: isLoggingIn ? 0.7 : 1,
                  marginTop: '0.25rem',
                }}
              >
                {isLoggingIn ? 'Signing in...' : 'Continue to Dashboard'}
              </button>

              {/* Collapsible Demo Accounts Drawer (Hidden by default for clean presentation) */}
              {users.length > 0 && (
                <div style={{ marginTop: '1rem', borderTop: '1px solid #E2E8F0', paddingTop: '0.85rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      padding: '0.5rem 0.75rem',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Quick Demo Accounts ({users.length})</span>
                    {showDemoAccounts ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {showDemoAccounts && (
                    <div
                      style={{
                        marginTop: '0.5rem',
                        border: '1px solid #E2E8F0',
                        borderRadius: '6px',
                        backgroundColor: '#FFFFFF',
                        maxHeight: '210px',
                        overflowY: 'auto',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.45rem 0.75rem',
                          borderBottom: '1px solid #E2E8F0',
                          backgroundColor: '#F8FAFC',
                          fontSize: '0.75rem',
                          color: '#64748B',
                        }}
                      >
                        <span>Click a row to auto-fill credentials</span>
                        <button
                          type="button"
                          onClick={onDeleteAllUsers}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#DC2626',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                          }}
                        >
                          Clear All
                        </button>
                      </div>
                      {users.map((u) => (
                        <div
                          key={u.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0.5rem 0.75rem',
                            borderBottom: '1px solid #F1F5F9',
                            fontSize: '0.8rem',
                          }}
                        >
                          <div
                            onClick={() => {
                              setLoginRole(u.role);
                              setLoginEmail(u.email);
                              setLoginPassword(u.password);
                              setLoginError('');
                            }}
                            style={{ cursor: 'pointer', flex: 1 }}
                          >
                            <div style={{ fontWeight: 600, color: '#0F172A' }}>
                              {u.name}{' '}
                              <span style={{ fontSize: '0.7rem', color: '#0F766E', fontWeight: 700 }}>
                                • {u.role.replace('_', ' ').toUpperCase()}
                              </span>
                            </div>
                            <div style={{ color: '#64748B', fontSize: '0.74rem' }}>{u.email}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteUser(u.id)}
                            title="Delete account"
                            style={{
                              border: '1px solid #FECACA',
                              backgroundColor: '#FEF2F2',
                              color: '#DC2626',
                              borderRadius: '4px',
                              padding: '0.25rem 0.4rem',
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </form>
          ) : step === 1 ? (
            <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F766E' }}>
                Step 1 of 3 — Email Verification
              </div>
              <div>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  style={inputStyle}
                  required
                />
              </div>
              {otpVerified && (
                <div
                  style={{
                    padding: '0.55rem 0.75rem',
                    borderRadius: '6px',
                    backgroundColor: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    color: '#166534',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                >
                  Email OTP Verified! Proceeding to Step 2...
                </div>
              )}
              {signupError && <p style={{ color: '#DC2626', fontSize: '0.82rem' }}>{signupError}</p>}
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '0.68rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#0F766E',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Send Verification OTP
              </button>
            </form>
          ) : step === 2 ? (
            <form onSubmit={handleStep2Next} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F766E' }}>
                Step 2 of 3 — Role & Security
              </div>
              <div>
                <label style={labelStyle}>Choose Account Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} style={inputStyle}>
                  <option value="resident">Resident</option>
                  <option value="clearing_staff">Support Staff</option>
                  <option value="driver">Waste Truck Driver</option>
                  <option value="partner">Service & NGO Partner (Others)</option>
                </select>
              </div>

              {role === 'clearing_staff' && (
                <div>
                  <label style={labelStyle}>Support Staff Sub-Role</label>
                  <select
                    value={supportSubRole}
                    onChange={(e) => setSupportSubRole(e.target.value as 'clearing_staff' | 'govt_worker')}
                    style={inputStyle}
                  >
                    <option value="clearing_staff">Complaint Clearing Staff</option>
                    <option value="govt_worker">Government Worker</option>
                  </select>
                </div>
              )}

              <div>
                <label style={labelStyle}>Create Password (min 6 chars)</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <SvgCaptcha
                challenge={captchaChallenge}
                value={captchaAnswer}
                onChange={setCaptchaAnswer}
                onRefresh={() => {
                  setCaptchaAnswer('');
                  setCaptchaChallenge(createCaptchaChallenge());
                }}
              />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  style={{ width: 'auto' }}
                />
                I agree to the NammaBin Terms and Conditions.
              </label>

              {signupError && <p style={{ color: '#DC2626', fontSize: '0.82rem' }}>{signupError}</p>}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '0.65rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#0F766E',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Continue to Onboarding
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCompleteSignup} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F766E' }}>
                Step 3 of 3 — Profile & Ward Details
              </div>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} required />
              </div>

              {finalRole === 'resident' && (
                <>
                  <div>
                    <label style={labelStyle}>Calling Name (Nickname)</label>
                    <input type="text" value={callingName} onChange={(e) => setCallingName(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Bengaluru Ward Number</label>
                    <select value={wardNumber} onChange={(e) => setWardNumber(e.target.value)} style={inputStyle}>
                      <option value="151">Ward 151 — Koramangala</option>
                      <option value="174">Ward 174 — HSR Layout</option>
                      <option value="177">Ward 177 — JP Nagar</option>
                      <option value="168">Ward 168 — Jayanagar</option>
                      <option value="82">Ward 82 — Indiranagar</option>
                      <option value="198">Ward 198 — Hemmigepura (RR Nagar)</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Assigned Driver Name (Optional)</label>
                    <input
                      type="text"
                      value={assignedDriverName}
                      onChange={(e) => setAssignedDriverName(e.target.value)}
                      placeholder="e.g., Driver Full Name"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Assigned Driver Email ID (Optional)</label>
                    <input
                      type="email"
                      value={assignedDriverEmail}
                      onChange={(e) => setAssignedDriverEmail(e.target.value)}
                      placeholder="driver@example.com"
                      style={inputStyle}
                    />
                  </div>
                </>
              )}

              {finalRole === 'driver' && (
                <>
                  <div>
                    <label style={labelStyle}>Assigned Ward Number</label>
                    <select value={wardNumber} onChange={(e) => setWardNumber(e.target.value)} style={inputStyle}>
                      <option value="151">Ward 151 — Koramangala</option>
                      <option value="174">Ward 174 — HSR Layout</option>
                      <option value="177">Ward 177 — JP Nagar</option>
                      <option value="168">Ward 168 — Jayanagar</option>
                      <option value="82">Ward 82 — Indiranagar</option>
                      <option value="198">Ward 198 — Hemmigepura (RR Nagar)</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Vehicle Number (Optional)</label>
                    <input
                      type="text"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      placeholder="e.g., KA-01-XX-0000"
                      style={inputStyle}
                    />
                  </div>
                </>
              )}

              {finalRole === 'partner' && (
                <>
                  <div>
                    <label style={labelStyle}>Partner Category</label>
                    <select
                      value={partnerCategory}
                      onChange={(e) => setPartnerCategory(e.target.value as typeof partnerCategory)}
                      style={inputStyle}
                    >
                      <option value="NGO">NGO</option>
                      <option value="Bulky Waste">Bulky Waste</option>
                      <option value="Recyclable">Recyclable</option>
                      <option value="Cleaning Services">Cleaning Services</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Community Name</label>
                    <input type="text" value={communityName} onChange={(e) => setCommunityName(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Service Areas</label>
                    <input type="text" value={serviceAreas} onChange={(e) => setServiceAreas(e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Service Pricing Notice</label>
                    <select value={serviceType} onChange={(e) => setServiceType(e.target.value as 'Free' | 'Paid')} style={inputStyle}>
                      <option value="Free">Free Service</option>
                      <option value="Paid">Paid Service</option>
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Services Offered / Activities</label>
                    <textarea rows={2} value={activities} onChange={(e) => setActivities(e.target.value)} style={inputStyle} />
                  </div>
                  {serviceType === 'Paid' && (
                    <div>
                      <label style={labelStyle}>Partner UPI ID</label>
                      <input
                        type="text"
                        value={partnerUpiId}
                        onChange={(e) => setPartnerUpiId(e.target.value)}
                        placeholder="name@bank"
                        style={inputStyle}
                        required
                      />
                    </div>
                  )}
                </>
              )}

              <div>
                <label style={labelStyle}>Phone Number</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Address</label>
                <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} style={inputStyle} required />
              </div>

              {signupError && <p style={{ color: '#DC2626', fontSize: '0.82rem' }}>{signupError}</p>}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSigningUp}
                  style={{
                    flex: 1,
                    padding: '0.65rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#0F766E',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    cursor: isSigningUp ? 'not-allowed' : 'pointer',
                    opacity: isSigningUp ? 0.7 : 1,
                  }}
                >
                  {isSigningUp ? 'Creating Account...' : 'Create Account'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Ward route board */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'clamp(1.5rem, 4vw, 3.25rem)',
          color: '#FFFFFF',
          backgroundColor: '#123f3a',
          backgroundImage:
            'linear-gradient(rgba(220, 236, 224, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(220, 236, 224, 0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          minHeight: '320px',
          overflow: 'hidden',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '520px',
            height: '520px',
            right: '-210px',
            bottom: '-260px',
            borderRadius: '50%',
            border: '72px solid rgba(191, 219, 182, 0.07)',
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 600 420"
          style={{
            position: 'absolute',
            inset: '0',
            width: '100%',
            height: '100%',
            opacity: 0.62,
          }}
        >
          <path d="M-30 315 C95 250, 175 355, 310 245 S510 165, 630 205" fill="none" stroke="#d6a23a" strokeWidth="5" strokeDasharray="14 12" />
          <path d="M80 -20 C125 95, 70 180, 195 250 S350 360, 410 450" fill="none" stroke="#91b9ad" strokeWidth="2" />
          <path d="M410 -30 C360 70, 430 160, 350 245 S260 345, 280 460" fill="none" stroke="#91b9ad" strokeWidth="2" />
          <circle cx="310" cy="245" r="9" fill="#f4b942" stroke="#123f3a" strokeWidth="5" />
          <circle cx="195" cy="250" r="5" fill="#fbfaf6" />
          <circle cx="510" cy="205" r="5" fill="#fbfaf6" />
        </svg>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            alignSelf: 'flex-start',
            backgroundColor: '#f4b942',
            color: '#17312e',
            border: '1px solid #f8cf73',
            borderRadius: '4px',
            padding: '0.45rem 0.75rem',
            fontSize: '0.78rem',
            fontWeight: 800,
            letterSpacing: '0.02em',
            zIndex: 1,
          }}
        >
          <MapPin size={14} /> BBMP Ward Operations • Bengaluru
        </div>

        <div style={{ maxWidth: '500px', zIndex: 1 }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem, 4.2vw, 3.25rem)', fontWeight: 700, lineHeight: 1.03, marginBottom: '1rem', color: '#FFFFFF', letterSpacing: '-0.035em' }}>
            Keep the ward moving.
          </h2>
          <p style={{ maxWidth: '430px', fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.82)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
            One live board for collection routes, resident reports and the partners who turn waste into a resource.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.65rem', fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', borderTop: '1px solid rgba(255,255,255,0.22)', paddingTop: '0.75rem' }}>
              <Truck size={16} /> Live GPS fleet telemetry & ward arrival alerts
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', borderTop: '1px solid rgba(255,255,255,0.22)', paddingTop: '0.75rem' }}>
              <CheckCircle2 size={16} /> Verified resident complaints & clearing staff dispatch
            </div>
          </div>
        </div>
      </div>

      {showOtpModal && (
        <OtpModal
          title="Verify Your Email Address"
          email={email}
          otpCode={generatedOtp}
          onVerified={() => {
            setOtpVerified(true);
            setShowOtpModal(false);
            setStep(2);
          }}
          onClose={() => setShowOtpModal(false)}
        />
      )}
    </div>
  );
}