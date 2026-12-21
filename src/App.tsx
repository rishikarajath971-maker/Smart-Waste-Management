import { useState, useEffect } from 'react';
import type {
  UserAccount,
  DriverWasteType,
  NotificationItem,
  Complaint,
  ServiceBooking,
  ScoreTicket,
  PlatformRules,
} from './types';
import { db, gpsSync } from './utils/storage';
import { insertComplaint, fetchComplaints, updateComplaint } from './utils/complaintsApi';
import { insertBooking, fetchBookings, updateBooking } from './utils/bookingsApi';
import { updateUserProfile, fetchUserProfiles } from './utils/usersApi';
import { insertTicket, fetchTickets, updateTicket } from './utils/ticketsApi';
import { insertNotification, fetchNotifications, markNotificationRead } from './utils/notificationsApi';
import { fetchRules, saveRules } from './utils/rulesApi';
import { AuthScreen } from './AuthScreen';
import { TopHeader } from './components/TopHeader';
import { AccountModal } from './components/AccountModal';
import { ResidentDashboard } from './dashboards/ResidentDashboard';
import { ClearingStaffDashboard } from './dashboards/ClearingStaffDashboard';
import { GovtWorkerDashboard } from './dashboards/GovtWorkerDashboard';
import { DriverDashboard } from './dashboards/DriverDashboard';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { PartnerDashboard } from './dashboards/PartnerDashboard';

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => db.getTheme());
  const [users, setUsers] = useState<UserAccount[]>(() => db.getUsers());
  const [deviceAccountIds, setDeviceAccountIds] = useState<string[]>(() => db.getDeviceAccountIds());
  const [defaultUserId, setDefaultUserId] = useState<string | null>(() => db.getDefaultUserId());
  const [activeUserId, setActiveUserId] = useState<string | null>(() => {
    const active = db.getActiveUserId();
    if (active) return active;
    return db.getDefaultUserId();
  });

  const [complaints, setComplaints] = useState<Complaint[]>(() => db.getComplaints());
  const [bookings, setBookings] = useState<ServiceBooking[]>(() => db.getBookings());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => db.getNotifications());
  const [tickets, setTickets] = useState<ScoreTicket[]>(() => db.getTickets());
  const [rules, setRules] = useState<PlatformRules>(() => db.getRules());

  const [showAccountModal, setShowAccountModal] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    db.setTheme(theme);
  }, [theme]);

  // Real-time cross-tab sync so residents immediately receive driver GPS ON/OFF & live coordinates
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'blr_waste_users' && e.newValue) {
        try {
          setUsers(JSON.parse(e.newValue) as UserAccount[]);
        } catch {
          // Ignore malformed storage payload
        }
      }
      if (e.key === 'blr_waste_notifications' && e.newValue) {
        try {
          setNotifications(JSON.parse(e.newValue) as NotificationItem[]);
        } catch {
          // Ignore malformed storage payload
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    const unsubscribeGps = gpsSync.subscribe((payload) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === payload.driverId
            ? {
                ...u,
                gpsActive: payload.gpsActive,
                gpsWasteType: payload.gpsActive ? payload.wasteType : undefined,
                gpsLat: payload.gpsActive ? payload.lat : undefined,
                gpsLng: payload.gpsActive ? payload.lng : undefined,
                gpsAccuracy: payload.gpsActive ? payload.accuracy : undefined,
                gpsUpdatedAt: payload.gpsActive ? payload.updatedAt : undefined,
              }
            : u
        )
      );
    });
    return () => {
      window.removeEventListener('storage', handleStorage);
      unsubscribeGps();
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      db.saveUsers(users);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [users]);

  useEffect(() => {
    db.saveDeviceAccountIds(deviceAccountIds);
  }, [deviceAccountIds]);

  useEffect(() => {
    db.setActiveUserId(activeUserId);
  }, [activeUserId]);

  useEffect(() => {
    db.setDefaultUserId(defaultUserId);
  }, [defaultUserId]);

  useEffect(() => {
    db.saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    if (!activeUserId) return;
    let cancelled = false;

    Promise.all([
      fetchComplaints(),
      fetchBookings(),
      fetchUserProfiles(),
      fetchTickets(),
      fetchNotifications(),
      fetchRules(),
    ]).then(([remoteComplaints, remoteBookings, remoteUsers, remoteTickets, remoteNotifications, remoteRules]) => {
      if (cancelled) return;

      if (remoteComplaints.length > 0) {
        setComplaints((local) => {
          const remoteIds = new Set(remoteComplaints.map((r) => r.id));
          return [...remoteComplaints, ...local.filter((c) => !remoteIds.has(c.id))];
        });
      }

      if (remoteBookings.length > 0) {
        setBookings((local) => {
          const remoteIds = new Set(remoteBookings.map((r) => r.id));
          return [...remoteBookings, ...local.filter((b) => !remoteIds.has(b.id))];
        });
      }

      if (remoteUsers.length > 0) {
        setUsers((local) => {
          const remoteIds = new Set(remoteUsers.map((r) => r.id));
          const localOnly = local.filter((u) => !remoteIds.has(u.id));
          const merged = remoteUsers.map((r) => {
            const l = local.find((u) => u.id === r.id);
            return l ? { ...r, password: l.password } : r;
          });
          return [...merged, ...localOnly];
        });
      }

      if (remoteTickets.length > 0) {
        setTickets((local) => {
          const remoteIds = new Set(remoteTickets.map((r) => r.id));
          return [...remoteTickets, ...local.filter((t) => !remoteIds.has(t.id))];
        });
      }

      if (remoteNotifications.length > 0) {
        setNotifications((local) => {
          const remoteIds = new Set(remoteNotifications.map((r) => r.id));
          return [...remoteNotifications, ...local.filter((n) => !remoteIds.has(n.id))];
        });
      }

      if (remoteRules) {
        setRules(remoteRules);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeUserId]);

  useEffect(() => {
    db.saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    db.saveTickets(tickets);
  }, [tickets]);

  useEffect(() => {
    db.saveRules(rules);
  }, [rules]);

  const addNotification = (n: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>) => {
  const item: NotificationItem = {
    ...n,
    id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    createdAt: new Date().toLocaleString(),
    read: false,
  };
  setNotifications((prev) => [item, ...prev]);
  void insertNotification(item);
};

  const isAccountUsable = (u: UserAccount) => u.role === 'resident' || u.role === 'admin' || u.approved;

  const rawActiveUser = users.find((u) => u.id === activeUserId) || null;
  const activeUser = rawActiveUser && isAccountUsable(rawActiveUser) ? rawActiveUser : null;

  const handleLoginSuccess = (loggedIn: UserAccount) => {
    if (!isAccountUsable(loggedIn)) {
      return;
    }
    setUsers((prev) => (prev.some((u) => u.id === loggedIn.id) ? prev : [...prev, loggedIn]));
    setDeviceAccountIds((prev) => (prev.includes(loggedIn.id) ? prev : [...prev, loggedIn.id]));
    setActiveUserId(loggedIn.id);
    if (!defaultUserId) setDefaultUserId(loggedIn.id);
    setShowAccountModal(false);
  };

  const handleRegisterSuccess = (newUser: UserAccount) => {
    setUsers((prev) => (prev.some((u) => u.id === newUser.id) ? prev : [...prev, newUser]));
    if (!isAccountUsable(newUser)) {
      return;
    }
    setDeviceAccountIds((prev) => (prev.includes(newUser.id) ? prev : [...prev, newUser.id]));
    setActiveUserId(newUser.id);
    if (!defaultUserId) setDefaultUserId(newUser.id);
  };

  const handleLogout = () => {
    setActiveUserId(null);
  };

  const handleDeleteSavedAccount = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    setDeviceAccountIds((prev) => prev.filter((id) => id !== userId));
    if (defaultUserId === userId) setDefaultUserId(null);
    if (activeUserId === userId) {
      const remaining = deviceAccountIds.filter((id) => id !== userId);
      setActiveUserId(remaining[0] || null);
    }
  };

  const handleDeleteAllAccounts = () => {
    setUsers([]);
    setDeviceAccountIds([]);
    setDefaultUserId(null);
    setActiveUserId(null);
    setShowAccountModal(false);
  };

  const handleUpdateProfile = (updated: UserAccount) => {
  setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  void updateUserProfile(updated);
  addNotification({
    userEmail: updated.email,
    type: 'password_reset',
    message: 'Profile details updated after Email OTP verification.',
  });
};

const handleUpdateResidentLocation = (updated: UserAccount) => {
  setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  void updateUserProfile(updated);
};

  const handleAddComplaint = (c: Complaint) => {
  setComplaints((prev) => [c, ...prev]);
  void insertComplaint(c).then((ok) => console.log('Saved to Supabase?', ok));
};

  const handleReplyAndResolve = (complaintId: string, reply: string, resolve: boolean) => {
  const target = complaints.find((c) => c.id === complaintId);
  void updateComplaint(complaintId, { staffReply: reply, status: resolve ? 'Resolved' : 'Assigned' });
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId
          ? { ...c, staffReply: reply, status: resolve ? 'Resolved' : 'Assigned' }
          : c
      )
    );
    if (target) {
      addNotification({
        userEmail: target.authorEmail,
        type: 'complaint_reply',
        message: `Complaint ${target.id} ${resolve ? 'resolved' : 'updated'}: ${reply}`,
      });
    }
  };

  const handleAssignComplaint = (complaintId: string, staffEmail: string) => {
  void updateComplaint(complaintId, { assignedToEmail: staffEmail, status: 'Assigned' });
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === complaintId ? { ...c, assignedToEmail: staffEmail, status: 'Assigned' } : c
      )
    );
  };

  const handleAddBooking = (b: ServiceBooking) => {
  setBookings((prev) => [b, ...prev]);
  void insertBooking(b);
};

const handleCancelBooking = (id: string) => {
  setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b)));
  void updateBooking(id, { status: 'Cancelled' });
};

const handlePayBooking = (id: string) => {
  setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, paymentStatus: 'Paid' } : b)));
  void updateBooking(id, { paymentStatus: 'Paid' });
};

const handleConfirmSlot = (bookingId: string, chosenSlot: string) => {
  const target = bookings.find((b) => b.id === bookingId);
  void updateBooking(bookingId, { confirmedSlot: chosenSlot, status: 'Confirmed' });
  setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, confirmedSlot: chosenSlot, status: 'Confirmed' } : b
      )
    );
    if (target) {
      addNotification({
        userEmail: target.residentEmail,
        type: 'pickup_confirmed',
        message: `Pickup ${target.id} slot confirmed for ${chosenSlot}.`,
      });
    }
  };

const handleIssuePriorNotice = (bookingId: string, notice: string) => {
  const target = bookings.find((b) => b.id === bookingId);
  void updateBooking(bookingId, { priorNotice: notice });
  setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, priorNotice: notice } : b)));
    if (target) {
      addNotification({
        userEmail: target.residentEmail,
        type: 'prohibited_notice',
        message: `Prior material notice on ${target.id}: ${notice}`,
      });
    }
  };

  // Every driver broadcasts real device GPS + selected waste type when ON and cleanly clears when OFF
  const handleToggleDriverGps = (active: boolean, wasteType?: DriverWasteType) => {
    if (!activeUser) return;
    const selectedWasteType = active ? wasteType || activeUser.gpsWasteType || 'Wet Waste' : undefined;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === activeUser.id
          ? {
              ...u,
              gpsActive: active,
              gpsWasteType: selectedWasteType,
              ...(active
                ? {}
                : {
                    gpsLat: undefined,
                    gpsLng: undefined,
                    gpsAccuracy: undefined,
                    gpsUpdatedAt: undefined,
                  }),
            }
          : u
      )
    );
    gpsSync.broadcast({
      driverId: activeUser.id,
      driverEmail: activeUser.email,
      wardNumber: activeUser.assignedWard,
      locality: activeUser.address,
      gpsActive: active,
      wasteType: selectedWasteType,
      lat: active ? activeUser.gpsLat : undefined,
      lng: active ? activeUser.gpsLng : undefined,
      accuracy: active ? activeUser.gpsAccuracy : undefined,
      updatedAt: active ? activeUser.gpsUpdatedAt : undefined,
    });
    if (active) {
      const impactedResidents = users.filter(
        (u) =>
          u.role === 'resident' &&
          (u.assignedDriverEmail?.toLowerCase() === activeUser.email.toLowerCase() ||
            (!u.assignedDriverEmail &&
              u.assignedDriverName?.toLowerCase() === activeUser.name.toLowerCase()))
      );
      impactedResidents.forEach((r) => {
        addNotification({
          userEmail: r.email,
          type: 'gps_on',
          message: `Driver ${activeUser.name} turned Live GPS ON for Ward ${activeUser.assignedWard || r.wardNumber || '151'} — Collecting: ${selectedWasteType}.`,
        });
      });
    }
  };

  const handleUpdateDriverWasteType = (wasteType: DriverWasteType) => {
    if (!activeUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === activeUser.id ? { ...u, gpsWasteType: wasteType } : u))
    );
    if (activeUser.gpsActive) {
      gpsSync.broadcast({
        driverId: activeUser.id,
        driverEmail: activeUser.email,
        wardNumber: activeUser.assignedWard,
        locality: activeUser.address,
        gpsActive: true,
        wasteType,
        lat: activeUser.gpsLat,
        lng: activeUser.gpsLng,
        accuracy: activeUser.gpsAccuracy,
        updatedAt: activeUser.gpsUpdatedAt,
      });
    }
  };

  const handleUpdateDriverLocation = (lat: number, lng: number, accuracy?: number) => {
    if (!activeUser) return;
    const updatedAt = new Date().toLocaleTimeString();
    setUsers((prev) =>
      prev.map((u) =>
        u.id === activeUser.id
          ? {
              ...u,
              gpsActive: true,
              gpsLat: lat,
              gpsLng: lng,
              gpsAccuracy: accuracy,
              gpsUpdatedAt: updatedAt,
            }
          : u
      )
    );
    gpsSync.broadcast({
      driverId: activeUser.id,
      driverEmail: activeUser.email,
      wardNumber: activeUser.assignedWard,
      locality: activeUser.address,
      gpsActive: true,
      wasteType: activeUser.gpsWasteType || 'Wet Waste',
      lat,
      lng,
      accuracy,
      updatedAt,
    });
  };

  const handleGradeResident = (residentEmail: string, score: number) => {
  const target = users.find((u) => u.email === residentEmail && u.role === 'resident');
  if (target) {
    const count = target.gradeCount || 1;
    const current = target.civicGrade ?? 4.5;
    const nextGrade = (current * count + score) / (count + 1);
    void updateUserProfile({ ...target, civicGrade: nextGrade, gradeCount: count + 1 });
  }
  setUsers((prev) =>
    prev.map((u) => {
      if (u.email !== residentEmail || u.role !== 'resident') return u;
      const count = u.gradeCount || 1;
      const current = u.civicGrade ?? 4.5;
      const nextGrade = (current * count + score) / (count + 1);
      return { ...u, civicGrade: nextGrade, gradeCount: count + 1 };
    })
  );
  addNotification({
    userEmail: residentEmail,
    type: 'civic_warning',
    message: `Civic segregation & conduct rating (${score}/5) recorded for your account.`,
  });
};

  const handleApproveUser = (userId: string, approved: boolean) => {
  setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, approved } : u)));
  const target = users.find((u) => u.id === userId);
  if (target) void updateUserProfile({ ...target, approved });
};

const handleRaiseScoreTicket = (ticket: ScoreTicket) => {
  setTickets((prev) => [ticket, ...prev]);
  void insertTicket(ticket);
};

const handleAuditTicket = (ticketId: string, finalScore: number) => {
  setTickets((prev) =>
    prev.map((t) => (t.id === ticketId ? { ...t, status: 'Audited', finalScore } : t))
  );
  void updateTicket(ticketId, { status: 'Audited', finalScore });
};

const handleMarkNotificationRead = (id: string) => {
  setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  void markNotificationRead(id);
};

const handleUpdateRules = (updatedRules: PlatformRules) => {
  setRules(updatedRules);
  void saveRules(updatedRules);
};

  if (!activeUser) {
    return (
      <AuthScreen
        users={users}
        onLoginSuccess={handleLoginSuccess}
        onRegisterSuccess={handleRegisterSuccess}
        onDeleteUser={handleDeleteSavedAccount}
        onDeleteAllUsers={handleDeleteAllAccounts}
      />
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)', color: 'var(--text)' }}>
      <TopHeader
        user={activeUser}
        theme={theme}
        notifications={notifications}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onMarkRead={handleMarkNotificationRead}
        onOpenAccountModal={() => setShowAccountModal(true)}
        onLogout={handleLogout}
      />

      {activeUser.role === 'resident' && (
        <ResidentDashboard
          user={activeUser}
          allUsers={users}
          complaints={complaints}
          bookings={bookings}
          rules={rules}
          deviceAccountCount={deviceAccountIds.length}
          isDefaultAccount={defaultUserId === activeUser.id}
          theme={theme}
          onAddComplaint={handleAddComplaint}
          onAddBooking={handleAddBooking}
          onCancelBooking={handleCancelBooking}
          onPayBooking={handlePayBooking}
          onUpdateProfile={handleUpdateProfile}
          onUpdateResidentLocation={handleUpdateResidentLocation}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onOpenAccountModal={() => setShowAccountModal(true)}
          onSetDefaultAccount={() => setDefaultUserId(activeUser.id)}
        />
      )}

      {activeUser.role === 'clearing_staff' && (
        <ClearingStaffDashboard
          user={activeUser}
          complaints={complaints}
          tickets={tickets}
          theme={theme}
          onReplyAndResolve={handleReplyAndResolve}
          onRaiseScoreTicket={handleRaiseScoreTicket}
          onUpdateProfile={handleUpdateProfile}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onOpenAccountModal={() => setShowAccountModal(true)}
        />
      )}

      {activeUser.role === 'govt_worker' && (
        <GovtWorkerDashboard
          user={activeUser}
          allUsers={users}
          complaints={complaints}
          tickets={tickets}
          theme={theme}
          onAssignComplaint={handleAssignComplaint}
          onAuditTicket={handleAuditTicket}
          onUpdateProfile={handleUpdateProfile}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onOpenAccountModal={() => setShowAccountModal(true)}
        />
      )}

      {activeUser.role === 'driver' && (
        <DriverDashboard
          user={activeUser}
          allUsers={users}
          complaints={complaints}
          rules={rules}
          theme={theme}
          onToggleDriverGps={handleToggleDriverGps}
          onUpdateDriverWasteType={handleUpdateDriverWasteType}
          onUpdateDriverLocation={handleUpdateDriverLocation}
          onGradeResident={handleGradeResident}
          onAddComplaint={handleAddComplaint}
          onUpdateProfile={handleUpdateProfile}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onOpenAccountModal={() => setShowAccountModal(true)}
        />
      )}

      {activeUser.role === 'admin' && (
        <AdminDashboard
          user={activeUser}
          allUsers={users}
          complaints={complaints}
          bookings={bookings}
          rules={rules}
          theme={theme}
          onApproveUser={handleApproveUser}
          onUpdateRules={handleUpdateRules}
          onUpdateProfile={handleUpdateProfile}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onOpenAccountModal={() => setShowAccountModal(true)}
        />
      )}

      {activeUser.role === 'partner' && (
        <PartnerDashboard
          user={activeUser}
          bookings={bookings}
          theme={theme}
          onConfirmSlot={handleConfirmSlot}
          onIssuePriorNotice={handleIssuePriorNotice}
          onUpdateProfile={handleUpdateProfile}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onOpenAccountModal={() => setShowAccountModal(true)}
        />
      )}

      {showAccountModal && (
        <AccountModal
          allUsers={users}
          deviceAccountIds={deviceAccountIds}
          activeUserId={activeUser.id}
          defaultUserId={defaultUserId}
          onSwitchAccount={(id) => {
            const target = users.find((u) => u.id === id);
            if (!target || !isAccountUsable(target)) {
              alert('This account is pending Admin approval and cannot be used yet.');
              return;
            }
            setActiveUserId(id);
            setShowAccountModal(false);
          }}
          onSetDefault={(id) => setDefaultUserId(id)}
          onDeleteSavedAccount={handleDeleteSavedAccount}
          onDeleteAllAccounts={handleDeleteAllAccounts}
          onAddNewAccount={() => {
            setShowAccountModal(false);
            setActiveUserId(null);
          }}
          onClose={() => setShowAccountModal(false)}
        />
      )}
    </div>
  );
}

export default App;