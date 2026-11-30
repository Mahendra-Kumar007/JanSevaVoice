import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import {
  loadUserSession,
  saveUserSession,
  loadComplaints,
  saveComplaints,
  resetAllDemoComplaints,
  loadClockOffsetDays,
  saveClockOffsetDays,
  loadEscalationThreshold,
  loadReadNotificationIds,
  saveReadNotificationIds,
  generateLocalReferenceId,
  assertOfficerRole,
} from './services/storageService';
import { checkHealth, createComplaint as syncComplaintToBackend, submitComplaintOnBackend } from './services/api';
import { mapDepartmentToBackendCategory } from './data/portalsData';
import { DEFAULT_DEMO_OFFICER_USER, DEMO_OFFICERS } from './data/demoData';
import { buildNotifications } from './services/notificationService';
import LandingAuthView from './components/auth/LandingAuthView';
import ProfileModal from './components/auth/ProfileModal';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import SimulatedClockBar from './components/layout/SimulatedClockBar';
import ToastContainer from './components/common/ToastContainer';
import CitizenDashboard from './components/dashboard/CitizenDashboard';
import VoiceAssistantView from './components/voice/VoiceAssistantView';
import ComplaintRegistration from './components/complaints/ComplaintRegistration';
import ComplaintTracker from './components/complaints/ComplaintTracker';
import SchemeDiscoveryView from './components/schemes/SchemeDiscoveryView';
import PoliceGuidanceView from './components/police/PoliceGuidanceView';
import OfficerAdminView from './components/officer/OfficerAdminView';
import AnalyticsDashboardView from './components/analytics/AnalyticsDashboardView';
import PublicTransparencyView from './components/analytics/PublicTransparencyView';
import NotificationsView from './components/notifications/NotificationsView';
import PrivacyLegalView from './components/legal/PrivacyLegalView';

export default function App() {
  const { t } = useTranslation();
  const [user, setUser] = useState(() => loadUserSession());
  const [publicPreview, setPublicPreview] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [complaints, setComplaints] = useState(() => loadComplaints());
  const [selectedRefId, setSelectedRefId] = useState(null);
  const [prefillDraft, setPrefillDraft] = useState(null);
  const [schemeSearchHint, setSchemeSearchHint] = useState('');

  const [clockOffsetDays, setClockOffsetDays] = useState(() => loadClockOffsetDays());
  const [thresholdDays] = useState(() => loadEscalationThreshold());
  const [readNotifIds, setReadNotifIds] = useState(() => loadReadNotificationIds());
  const [serverStatus, setServerStatus] = useState('offline');
  const [toasts, setToasts] = useState([]);

  const simulatedNowMs = useMemo(() => {
    return Date.now() + clockOffsetDays * 86400000;
  }, [clockOffsetDays]);

  const addToast = useCallback((title, message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  // Gentle optional check for local FastAPI backend
  useEffect(() => {
    let active = true;
    checkHealth()
      .then(() => {
        if (active) setServerStatus('healthy');
      })
      .catch(() => {
        if (active) setServerStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const notifications = useMemo(
    () => buildNotifications(complaints, simulatedNowMs, thresholdDays, readNotifIds),
    [complaints, simulatedNowMs, thresholdDays, readNotifIds]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const updateComplaintsState = (updater) => {
    setComplaints((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveComplaints(next);
      return next;
    });
  };

  // Auth handlers
  const handleLogin = (newUser) => {
    saveUserSession(newUser);
    setUser(newUser);
    setPublicPreview(false);
    setActiveTab(newUser.role === 'officer' ? 'officer' : 'dashboard');
    addToast(
      'Demo Session Started',
      `Signed in as ${newUser.name} (${newUser.role === 'officer' ? 'Officer/Admin Demo' : 'Citizen Demo'}).`,
      'success'
    );
  };

  const handleLogout = () => {
    saveUserSession(null);
    setUser(null);
    setSelectedRefId(null);
  };

  const handleSaveProfile = (updatedUser) => {
    saveUserSession(updatedUser);
    setUser(updatedUser);
    addToast('Profile Updated', 'Your local demo preferences have been saved.', 'success');
  };

  const handleToggleLanguage = () => {
    if (!user) return;
    const nextLang = user.preferredLanguage === 'hi' ? 'en' : 'hi';
    const updated = { ...user, preferredLanguage: nextLang };
    saveUserSession(updated);
    setUser(updated);
    i18n.changeLanguage(nextLang);
    addToast(
      'Language Updated',
      nextLang === 'hi' ? 'Interface switched to हिन्दी (Hindi).' : 'Interface switched to English.',
      'info'
    );
  };

  const handleSwitchRole = () => {
    if (!user) return;
    if (user.role === 'officer') {
      const nextUser = {
        id: 'cit-switched',
        name: user.previousCitizenName || 'Asha Devi (Demo Citizen)',
        emailOrMobile: 'demo-citizen@example.invalid',
        preferredLanguage: user.preferredLanguage || 'en',
        ward: 'Demo Ward 4',
        role: 'citizen',
        isSimulatedAuth: true,
      };
      saveUserSession(nextUser);
      setUser(nextUser);
      if (activeTab === 'officer') setActiveTab('dashboard');
      addToast('Switched to Citizen Role', 'Simulated Citizen view active.', 'info');
    } else {
      const nextUser = {
        ...DEFAULT_DEMO_OFFICER_USER,
        preferredLanguage: user.preferredLanguage || 'en',
        previousCitizenName: user.name,
      };
      saveUserSession(nextUser);
      setUser(nextUser);
      setActiveTab('officer');
      addToast('Switched to Officer / Admin (Demo)', 'Role-gated accountability desk unlocked.', 'info');
    }
  };

  // Simulated clock handlers
  const handleAdvanceDays = (days) => {
    setClockOffsetDays((prev) => {
      const next = prev + days;
      saveClockOffsetDays(next);
      addToast(
        'Simulated Clock Advanced',
        `Clock moved forward by +${days} day(s) (Total offset: +${next}d). Check Day 5 reminders & Overdue records.`,
        'info'
      );
      return next;
    });
  };

  const handleResetClock = () => {
    saveClockOffsetDays(0);
    setClockOffsetDays(0);
    addToast('Clock Reset', 'Simulated clock returned to real time (+0d).', 'info');
  };

  const handleResetDemo = () => {
    const fresh = resetAllDemoComplaints();
    setComplaints(fresh);
    setClockOffsetDays(0);
    setReadNotifIds([]);
    setSelectedRefId(null);
    addToast('Demo Data Reset', 'Restored original fictional demo dataset and reset clock.', 'success');
  };

  // Save new complaint
  const handleSaveComplaint = async (payload) => {
    const nowIso = new Date(simulatedNowMs).toISOString();
    const isSimulatedSubmit = Boolean(payload.simulateDemoIntake);

    // When the optional backend is online it is the source of the reference ID, so the
    // local record and the SQLite record share one ID. Offline (or on any error) we
    // fall back to a local ID and mark the record "local only".
    let refId = null;
    let syncState = 'local-only';
    if (serverStatus === 'healthy') {
      try {
        const created = await syncComplaintToBackend({
          citizen_name: payload.citizen_name,
          title: payload.title,
          department: payload.department,
          category: mapDepartmentToBackendCategory(payload.department),
          description: payload.description,
          location: payload.location,
          preferred_language: payload.preferredLanguage || 'en',
        });
        const clash = complaints.some(
          (c) => c.reference_id.toUpperCase() === String(created.reference_id).toUpperCase()
        );
        if (created?.reference_id && !clash) {
          refId = created.reference_id;
          syncState = 'synced';
          if (isSimulatedSubmit) {
            try {
              await submitComplaintOnBackend(refId);
            } catch {
              // Non-blocking: the local record stays authoritative.
            }
          }
        }
      } catch {
        // Non-blocking fallback: localStorage remains the primary MVP store
      }
    }
    if (!refId) refId = generateLocalReferenceId(complaints);

    const newRecord = {
      reference_id: refId,
      title: payload.title,
      citizen_name: payload.citizen_name,
      department: payload.department,
      category: payload.department,
      location: payload.location,
      preferredLanguage: payload.preferredLanguage,
      description: payload.description,
      status: isSimulatedSubmit ? 'Submitted' : 'Draft',
      isDemoData: false,
      syncState,
      officialSubmissionVerified: false,
      demoSimulatedSubmission: isSimulatedSubmit,
      submissionSourceLabel: isSimulatedSubmit
        ? 'Demo Simulated Submission (Local Only)'
        : 'Draft / Saved in JanSeva Voice',
      verifiedServiceSlaDays: null,
      verifiedServiceSlaSource: null,
      created_at: nowIso,
      submittedAt: isSimulatedSubmit ? nowIso : null,
      lastUpdatedAt: nowIso,
      attachments: payload.attachments || [],
      assignedOfficer: null,
      reassignmentHistory: [],
      resolutionDetails: null,
      escalation: {
        citizenApproved: false,
        approvedAt: null,
        draftText: '',
        appellateAuthority: `Grievance Redressal Officer (${payload.department})`,
      },
      timeline: [
        {
          id: `tl-${Date.now()}`,
          stage: isSimulatedSubmit ? 'Submitted' : 'Draft',
          timestamp: nowIso,
          actorName: payload.citizen_name,
          actorRole: 'Citizen',
          details: isSimulatedSubmit
            ? 'Demo simulated submission logged locally (timer active for hackathon testing; not officially filed).'
            : 'Saved locally as "Draft / Saved in JanSeva Voice". Official timer inactive.',
        },
      ],
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowIso,
          actorName: payload.citizen_name,
          actorRole: 'Citizen',
          action: isSimulatedSubmit ? 'SIMULATE_DEMO_INTAKE' : 'SAVE_LOCAL_DRAFT',
          fromStatus: null,
          toStatus: isSimulatedSubmit ? 'Submitted' : 'Draft',
          details: 'Created via JanSeva Voice MVP.',
        },
      ],
    };

    updateComplaintsState((prev) => [newRecord, ...prev]);
    addToast(
      isSimulatedSubmit ? 'Demo Submission Logged' : 'Draft Saved Locally',
      `Reference ID ${refId} saved in JanSeva Voice.`,
      'success'
    );
    return newRecord;
  };

  // Convert local draft to Demo Simulated Submission so timer can be tested
  const handleSimulateSubmission = (referenceId) => {
    const nowIso = new Date(simulatedNowMs).toISOString();
    const target = complaints.find((c) => c.reference_id === referenceId);
    if (serverStatus === 'healthy' && target?.syncState === 'synced') {
      submitComplaintOnBackend(referenceId).catch(() => {});
    }
    updateComplaintsState((prev) =>
      prev.map((c) => {
        if (c.reference_id !== referenceId) return c;
        return {
          ...c,
          status: 'Submitted',
          demoSimulatedSubmission: true,
          submissionSourceLabel: 'Demo Simulated Submission (Local Only)',
          submittedAt: nowIso,
          lastUpdatedAt: nowIso,
          timeline: [
            ...(c.timeline || []),
            {
              id: `tl-${Date.now()}`,
              stage: 'Submitted',
              timestamp: nowIso,
              actorName: user?.name || c.citizen_name,
              actorRole: 'Citizen (Demo Simulation)',
              details: 'Marked as Demo Simulated Submission to test 10-day escalation timer (not officially submitted).',
            },
          ],
          auditLog: [
            ...(c.auditLog || []),
            {
              id: `aud-${Date.now()}`,
              timestamp: nowIso,
              actorName: user?.name || c.citizen_name,
              actorRole: 'Citizen',
              action: 'SIMULATE_DEMO_INTAKE',
              fromStatus: c.status,
              toStatus: 'Submitted',
              details: 'Demo timer activated.',
            },
          ],
        };
      })
    );
    addToast('Demo Timer Started', `${referenceId} is now in Demo Simulated Submitted state.`, 'info');
  };

  // Citizen reviews & approves escalation draft
  const handleApproveEscalation = (referenceId, draftText) => {
    const nowIso = new Date(simulatedNowMs).toISOString();
    updateComplaintsState((prev) =>
      prev.map((c) => {
        if (c.reference_id !== referenceId) return c;
        return {
          ...c,
          status: 'Escalated',
          lastUpdatedAt: nowIso,
          escalation: {
            ...c.escalation,
            citizenApproved: true,
            approvedAt: nowIso,
            draftText,
          },
          timeline: [
            ...(c.timeline || []),
            {
              id: `tl-${Date.now()}`,
              stage: 'Escalated',
              timestamp: nowIso,
              actorName: user?.name || c.citizen_name,
              actorRole: 'Citizen',
              details: 'Citizen reviewed & approved Demo Escalation Draft (Simulated — not filed to external govt portal).',
            },
          ],
          auditLog: [
            ...(c.auditLog || []),
            {
              id: `aud-${Date.now()}`,
              timestamp: nowIso,
              actorName: user?.name || c.citizen_name,
              actorRole: 'Citizen',
              action: 'APPROVE_DEMO_ESCALATION',
              fromStatus: c.status,
              toStatus: 'Escalated',
              details: 'Escalation draft approved in demo mode.',
            },
          ],
        };
      })
    );
    addToast(
      'Demo Escalation Approved',
      `${referenceId} marked Escalated in demo mode. External filing requires an official portal integration.`,
      'success'
    );
  };

  // Officer/Admin role-gated updates
  const handleOfficerUpdateComplaint = (referenceId, update) => {
    try {
      assertOfficerRole(user);
    } catch (err) {
      addToast('Access Denied', err.message, 'error');
      return;
    }

    const officer = user.officerProfile || DEMO_OFFICERS[0];
    const nowIso = new Date(simulatedNowMs).toISOString();

    updateComplaintsState((prev) =>
      prev.map((c) => {
        if (c.reference_id !== referenceId) return c;
        const isResolved = update.status === 'Resolved';
        const assigned = c.assignedOfficer || { ...officer, assignedAt: nowIso };
        const detailLine = update.actionTaken
          ? `${update.actionTaken}${update.resolutionRemarks ? ` — ${update.resolutionRemarks}` : ''}`
          : update.resolutionRemarks || `Status updated to ${update.status}.`;

        return {
          ...c,
          status: update.status,
          submittedAt: c.submittedAt || nowIso,
          lastUpdatedAt: nowIso,
          assignedOfficer: assigned,
          resolutionDetails: isResolved
            ? {
                resolvedByName: officer.name,
                officerDesignation: officer.designation,
                department: officer.department,
                resolvedAt: nowIso,
                actionTaken: update.actionTaken,
                resolutionRemarks: update.resolutionRemarks,
                supportingReference: update.supportingReference || null,
              }
            : c.resolutionDetails,
          timeline: [
            ...(c.timeline || []),
            {
              id: `tl-${Date.now()}`,
              stage: update.status,
              timestamp: nowIso,
              actorName: officer.name,
              actorRole: 'Officer (Demo)',
              details: detailLine,
            },
          ],
          auditLog: [
            ...(c.auditLog || []),
            {
              id: `aud-${Date.now()}`,
              timestamp: nowIso,
              actorName: officer.name,
              actorRole: 'Officer/Admin',
              action: isResolved ? 'RESOLVE_COMPLAINT' : 'STATUS_UPDATE',
              fromStatus: c.status,
              toStatus: update.status,
              details: detailLine,
            },
          ],
        };
      })
    );

    addToast('Complaint Updated', `${referenceId} updated to "${update.status}" with audit entry.`, 'success');
  };

  const handleOfficerReassignComplaint = (referenceId, newOfficer, reason) => {
    try {
      assertOfficerRole(user);
    } catch (err) {
      addToast('Access Denied', err.message, 'error');
      return;
    }

    const actor = user.officerProfile || DEMO_OFFICERS[0];
    const nowIso = new Date(simulatedNowMs).toISOString();

    updateComplaintsState((prev) =>
      prev.map((c) => {
        if (c.reference_id !== referenceId) return c;
        const prevOfficer = c.assignedOfficer;
        const nextStatus = c.status === 'Draft' || c.status === 'Submitted' ? 'Assigned' : c.status;

        const reassignmentEntry = prevOfficer
          ? [
              ...(c.reassignmentHistory || []),
              {
                previousOfficer: prevOfficer.name,
                previousDesignation: prevOfficer.designation,
                newOfficer: newOfficer.name,
                newDesignation: newOfficer.designation,
                reassignedAt: nowIso,
                reassignedBy: actor.name,
                reason,
              },
            ]
          : c.reassignmentHistory || [];

        return {
          ...c,
          status: nextStatus,
          submittedAt: c.submittedAt || nowIso,
          lastUpdatedAt: nowIso,
          assignedOfficer: { ...newOfficer, assignedAt: nowIso },
          reassignmentHistory: reassignmentEntry,
          timeline: [
            ...(c.timeline || []),
            {
              id: `tl-${Date.now()}`,
              stage: prevOfficer ? 'Reassigned' : 'Assigned',
              timestamp: nowIso,
              actorName: actor.name,
              actorRole: 'Officer/Admin (Demo)',
              details: prevOfficer
                ? `Reassigned from ${prevOfficer.name} to ${newOfficer.name}. Reason: ${reason}`
                : `Assigned to ${newOfficer.name} (${newOfficer.designation}). Reason: ${reason}`,
            },
          ],
          auditLog: [
            ...(c.auditLog || []),
            {
              id: `aud-${Date.now()}`,
              timestamp: nowIso,
              actorName: actor.name,
              actorRole: 'Officer/Admin',
              action: prevOfficer ? 'REASSIGN_OFFICER' : 'ASSIGN_OFFICER',
              fromStatus: c.status,
              toStatus: nextStatus,
              details: prevOfficer ? `${prevOfficer.name} -> ${newOfficer.name}: ${reason}` : `Assigned ${newOfficer.name}`,
            },
          ],
        };
      })
    );

    addToast('Officer Assignment Saved', `${referenceId} assigned to ${newOfficer.name}.`, 'success');
  };

  // Notification handlers
  const handleMarkRead = (id) => {
    setReadNotifIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveReadNotificationIds(next);
      return next;
    });
  };

  const handleMarkAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    saveReadNotificationIds(allIds);
    setReadNotifIds(allIds);
  };

  // Cross-module navigation helpers
  const openTrackerForId = (refId) => {
    setSelectedRefId(refId || null);
    setActiveTab('track');
  };

  // Public unauthenticated preview OR Landing/Auth
  if (!user && publicPreview) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-8 max-w-6xl mx-auto">
        <PublicTransparencyView
          complaints={complaints}
          simulatedNowMs={simulatedNowMs}
          thresholdDays={thresholdDays}
          isAuthenticated={false}
          onBackToAuth={() => setPublicPreview(false)}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LandingAuthView
          onLogin={handleLogin}
          onOpenPublicTransparency={() => setPublicPreview(true)}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'track') setSelectedRefId(null);
        }}
        user={user}
        unreadCount={unreadCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          user={user}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleLanguage={handleToggleLanguage}
          onSwitchRole={handleSwitchRole}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenNotifications={() => setActiveTab('notifications')}
          unreadCount={unreadCount}
          serverStatus={serverStatus}
          clockOffsetDays={clockOffsetDays}
          onResetDemo={handleResetDemo}
        />

        <SimulatedClockBar
          simulatedNowMs={simulatedNowMs}
          clockOffsetDays={clockOffsetDays}
          onAdvanceDays={handleAdvanceDays}
          onResetClock={handleResetClock}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <CitizenDashboard
              user={user}
              complaints={complaints}
              simulatedNowMs={simulatedNowMs}
              thresholdDays={thresholdDays}
              onNavigate={setActiveTab}
              onInspectComplaint={openTrackerForId}
            />
          )}

          {activeTab === 'voice' && (
            <VoiceAssistantView
              user={user}
              complaints={complaints}
              onPrefillComplaint={(draft) => {
                setPrefillDraft(draft);
                setActiveTab('register');
              }}
              onOpenTracker={openTrackerForId}
              onOpenSchemes={(query) => {
                setSchemeSearchHint(query);
                setActiveTab('schemes');
              }}
              onOpenPolice={() => setActiveTab('police')}
            />
          )}

          {activeTab === 'register' && (
            <ComplaintRegistration
              user={user}
              prefillDraft={prefillDraft}
              onClearPrefill={() => setPrefillDraft(null)}
              onSaveComplaint={handleSaveComplaint}
              onOpenTracker={openTrackerForId}
              onOpenPoliceGuidance={() => setActiveTab('police')}
            />
          )}

          {activeTab === 'track' && (
            <ComplaintTracker
              complaints={complaints}
              selectedReferenceId={selectedRefId}
              onSelectReferenceId={setSelectedRefId}
              simulatedNowMs={simulatedNowMs}
              thresholdDays={thresholdDays}
              onApproveEscalation={handleApproveEscalation}
              onSimulateSubmission={handleSimulateSubmission}
            />
          )}

          {activeTab === 'schemes' && <SchemeDiscoveryView initialSearch={schemeSearchHint} />}

          {activeTab === 'police' && (
            <PoliceGuidanceView onNavigateToGrievance={() => setActiveTab('track')} />
          )}

          {activeTab === 'officer' && (
            <OfficerAdminView
              user={user}
              complaints={complaints}
              simulatedNowMs={simulatedNowMs}
              thresholdDays={thresholdDays}
              onSwitchToOfficer={handleSwitchRole}
              onOfficerUpdateComplaint={handleOfficerUpdateComplaint}
              onOfficerReassignComplaint={handleOfficerReassignComplaint}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboardView
              complaints={complaints}
              simulatedNowMs={simulatedNowMs}
              thresholdDays={thresholdDays}
            />
          )}

          {activeTab === 'transparency' && (
            <PublicTransparencyView
              complaints={complaints}
              simulatedNowMs={simulatedNowMs}
              thresholdDays={thresholdDays}
              isAuthenticated={true}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onOpenComplaint={openTrackerForId}
            />
          )}

          {activeTab === 'legal' && <PrivacyLegalView />}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-8 py-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>{t('brand.name')}</strong> — "{t('brand.tagline')}" • {t('brand.footerNotice')}
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setActiveTab('transparency')} className="hover:text-navy-800 font-semibold">
              Public Transparency
            </button>
            <button type="button" onClick={() => setActiveTab('legal')} className="hover:text-navy-800 font-semibold">
              Privacy &amp; Disclaimer
            </button>
          </div>
        </footer>
      </div>

      {profileOpen && (
        <ProfileModal
          user={user}
          onClose={() => setProfileOpen(false)}
          onSave={handleSaveProfile}
        />
      )}

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
      />
    </div>
  );
}
