import { useState } from 'react';
import type { UserAccount, UserRole } from './types';
import { generateCode } from './utils/storage';
import { OtpModal } from './components/OtpModal';
import { SvgCaptcha, createCaptchaChallenge } from './components/SvgCaptcha';
import { Shield, LogIn, UserPlus, Trash2 } from 'lucide-react';

interface AuthScreenProps {
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  onRegisterSuccess: (newUser: UserAccount) => void;
  onDeleteUser: (userId: string) => void;
  onDeleteAllUsers: () => void;
}

export function AuthScreen({ users, onLoginSuccess, onRegisterSuccess, onDeleteUser, onDeleteAllUsers }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  // Login state
  const [loginRole, setLoginRole] = useState<UserRole>('resident');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(
      (u) =>
        u.email.trim().toLowerCase() === loginEmail.trim().toLowerCase() &&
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

  const handleCompleteSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setSignupError('Please fill in Name, Phone Number, and Address.');
      return;
    }
    if (finalRole === 'partner' && serviceType === 'Paid' && !partnerUpiId.trim()) {
      setSignupError('Please enter a UPI ID for your paid partner service.');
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
      id: 'u-' + Date.now(),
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
      approved: finalRole === 'resident' || finalRole === 'admin',
      civicGrade: finalRole === 'resident' ? 4.5 : undefined,
      gradeCount: finalRole === 'resident' ? 1 : undefined,
      communityName: finalRole === 'partner' ? communityName || name.trim() : undefined,
      serviceAreas: finalRole === 'partner' ? serviceAreas : undefined,
      activities: finalRole === 'partner' ? activities : undefined,
      serviceType: finalRole === 'partner' ? serviceType : undefined,
      partnerCategory: finalRole === 'partner' ? partnerCategory : undefined,
      partnerUpiId: finalRole === 'partner' ? partnerUpiId.trim() || undefined : undefined,
    };

    onRegisterSuccess(newUser);
  };


  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem', backgroundColor: 'var(--bg-secondary)' }}>
      <div className="card" style={{ maxWidth: '540px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <Shield size={24} />
            <h2>Bengaluru Smart Waste & Civic Portal</h2>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Light & Dark Theme • Role-Based Access • Multi-Account Ready
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'center' }}
            onClick={() => {
              setMode('login');
              setLoginError('');
            }}
          >
            <LogIn size={16} /> Login
          </button>
          <button
            type="button"
            className={`btn ${mode === 'signup' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'center' }}
            onClick={() => {
              setMode('signup');
              setSignupError('');
            }}
          >
            <UserPlus size={16} /> Sign Up
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label>Select Role</label>
              <select value={loginRole} onChange={(e) => setLoginRole(e.target.value as UserRole)}>
                <option value="resident">Resident</option>
                <option value="clearing_staff">Support Staff — Complaint Clearing Staff</option>
                <option value="govt_worker">Support Staff — Government Worker</option>
                <option value="driver">Waste Truck Driver</option>
                <option value="admin">Admin</option>
                <option value="partner">Service & NGO Partner (Others)</option>
              </select>
            </div>
            <div>
              <label>Email Address</label>
              <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div>
              <label>Password</label>
              <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter password" required />
            </div>
            {loginError && <p style={{ color: 'var(--alert)', fontSize: '0.85rem' }}>{loginError}</p>}
            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              Sign In
            </button>

            {users.length > 0 && (
              <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    Existing Logins ({users.length})
                  </span>
                  <button
                    type="button"
                    className="btn btn-alert"
                    style={{ fontSize: '0.75rem', padding: '0.25rem 0.55rem' }}
                    onClick={onDeleteAllUsers}
                  >
                    <Trash2 size={13} /> Delete All Logins
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {users.map((u) => (
                    <div
                      key={u.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 0.65rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--bg-secondary)',
                        fontSize: '0.82rem',
                      }}
                    >
                      <div>
                        <strong>{u.name}</strong> ({u.role.replace('_', ' ').toUpperCase()})
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>{u.email}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-alert"
                        style={{ fontSize: '0.74rem', padding: '0.25rem 0.55rem' }}
                        onClick={() => onDeleteUser(u.id)}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        ) : step === 1 ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Step 1 of 3: Email & OTP Verification</div>
            <div>
              <label>Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@domain.com" required />
            </div>
            {otpVerified && (
              <div style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', backgroundColor: 'var(--primary)', color: '#121212', fontSize: '0.85rem', fontWeight: 600 }}>
                Email OTP Verified! Proceeding to Step 2...
              </div>
            )}
            {signupError && <p style={{ color: 'var(--alert)', fontSize: '0.85rem' }}>{signupError}</p>}
            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
              Send Email OTP
            </button>
          </form>
        ) : step === 2 ? (
          <form onSubmit={handleStep2Next} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Step 2 of 3: Role, Password, Captcha & Terms</div>
            <div>
              <label>Choose Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option value="resident">Resident</option>
                <option value="clearing_staff">Support Staff</option>
                <option value="driver">Waste Truck Driver</option>
                <option value="admin">Admin</option>
                <option value="partner">Service & NGO Partner (Others)</option>
              </select>
            </div>

            {role === 'clearing_staff' && (
              <div>
                <label>Support Staff Sub-Role</label>
                <select value={supportSubRole} onChange={(e) => setSupportSubRole(e.target.value as 'clearing_staff' | 'govt_worker')}>
                  <option value="clearing_staff">Complaint Clearing Staff</option>
                  <option value="govt_worker">Government Worker</option>
                </select>
              </div>
            )}

            <div>
              <label>Create Password (min 6 chars)</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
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

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, cursor: 'pointer' }}>
              <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} style={{ width: 'auto' }} />
              I agree to the Bengaluru Civic Portal Terms and Conditions.
            </label>

            {signupError && <p style={{ color: 'var(--alert)', fontSize: '0.85rem' }}>{signupError}</p>}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Continue to Onboarding</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCompleteSignup} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>Step 3 of 3: Role Onboarding Details</div>
            <div>
              <label>Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            {finalRole === 'resident' && (
              <>
                <div>
                  <label>Calling Name (Nickname)</label>
                  <input type="text" value={callingName} onChange={(e) => setCallingName(e.target.value)} />
                </div>
                <div>
                  <label>Bengaluru Ward Number</label>
                  <select value={wardNumber} onChange={(e) => setWardNumber(e.target.value)}>
                    <option value="151">Ward 151 — Koramangala</option>
                    <option value="174">Ward 174 — HSR Layout</option>
                    <option value="177">Ward 177 — JP Nagar</option>
                    <option value="168">Ward 168 — Jayanagar</option>
                    <option value="82">Ward 82 — Indiranagar</option>
                    <option value="198">Ward 198 — Hemmigepura (RR Nagar)</option>
                  </select>
                </div>
                <div>
                  <label>Assigned Driver Name (Optional)</label>
                  <input type="text" value={assignedDriverName} onChange={(e) => setAssignedDriverName(e.target.value)} placeholder="e.g., Driver Full Name" />
                </div>
                <div>
                  <label>Assigned Driver Email ID (Optional)</label>
                  <input type="email" value={assignedDriverEmail} onChange={(e) => setAssignedDriverEmail(e.target.value)} placeholder="driver@example.com" />
                </div>
              </>
            )}

            {finalRole === 'driver' && (
              <>
                <div>
                  <label>Assigned Ward Number</label>
                  <select value={wardNumber} onChange={(e) => setWardNumber(e.target.value)}>
                    <option value="151">Ward 151 — Koramangala</option>
                    <option value="174">Ward 174 — HSR Layout</option>
                    <option value="177">Ward 177 — JP Nagar</option>
                    <option value="168">Ward 168 — Jayanagar</option>
                    <option value="82">Ward 82 — Indiranagar</option>
                    <option value="198">Ward 198 — Hemmigepura (RR Nagar)</option>
                  </select>
                </div>
                <div>
                  <label>Vehicle Number (Optional)</label>
                  <input type="text" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="e.g., KA-01-XX-0000" />
                </div>
              </>
            )}

            {finalRole === 'partner' && (
              <>
                <div>
                  <label>Partner Category</label>
                  <select value={partnerCategory} onChange={(e) => setPartnerCategory(e.target.value as typeof partnerCategory)}>
                    <option value="NGO">NGO</option>
                    <option value="Bulky Waste">Bulky Waste</option>
                    <option value="Recyclable">Recyclable</option>
                    <option value="Cleaning Services">Cleaning Services</option>
                  </select>
                </div>
                <div>
                  <label>Community Name</label>
                  <input type="text" value={communityName} onChange={(e) => setCommunityName(e.target.value)} />
                </div>
                <div>
                  <label>Service Areas</label>
                  <input type="text" value={serviceAreas} onChange={(e) => setServiceAreas(e.target.value)} />
                </div>
                <div>
                  <label>Service Pricing Notice</label>
                  <select value={serviceType} onChange={(e) => setServiceType(e.target.value as 'Free' | 'Paid')}>
                    <option value="Free">Free Service</option>
                    <option value="Paid">Paid Service</option>
                  </select>
                </div>
                <div>
                  <label>Services Offered / Activities</label>
                  <textarea rows={2} value={activities} onChange={(e) => setActivities(e.target.value)} />
                </div>
                {serviceType === 'Paid' && (
                  <div>
                    <label>Partner UPI ID</label>
                    <input
                      type="text"
                      value={partnerUpiId}
                      onChange={(e) => setPartnerUpiId(e.target.value)}
                      placeholder="name@bank"
                      required
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label>Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div>
              <label>Address</label>
              <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>

            {signupError && <p style={{ color: 'var(--alert)', fontSize: '0.85rem' }}>{signupError}</p>}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>Back</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                Create Account
              </button>
            </div>
          </form>
        )}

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
    </div>
  );
}