import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UserCog,
  ShieldAlert,
  ArrowRightLeft,
  CheckCircle2,
  Lock,
  UserCheck,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import DemoBanner from '../common/DemoBanner';
import { DEMO_OFFICERS } from '../../data/demoData';
import { evaluateComplaintEscalation } from '../../services/escalationEngine';

const OFFICER_UPDATABLE_STATUSES = [
  'Submitted',
  'Assigned',
  'Under Review',
  'Action Taken',
  'Resolved',
  'Rejected',
];

export default function OfficerAdminView({
  user,
  complaints,
  simulatedNowMs,
  thresholdDays,
  onSwitchToOfficer,
  onOfficerUpdateComplaint,
  onOfficerReassignComplaint,
}) {
  const [selectedRefId, setSelectedRefId] = useState(complaints[0]?.reference_id || null);
  const [nextStatus, setNextStatus] = useState('Under Review');
  const [actionTaken, setActionTaken] = useState('');
  const [remarks, setRemarks] = useState('');
  const [supportingRef, setSupportingRef] = useState('');
  const [reassignOfficerId, setReassignOfficerId] = useState(DEMO_OFFICERS[0].id);
  const [reassignReason, setReassignReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { t } = useTranslation();
  const isAuthorized = user?.role === 'officer';

  const selected = useMemo(() => {
    return complaints.find((c) => c.reference_id === selectedRefId) || complaints[0] || null;
  }, [complaints, selectedRefId]);

  if (!isAuthorized) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-saffron-50 text-saffron-700 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-black text-navy-900">{t('officer.authRequiredTitle')}</h1>
        <p className="text-sm text-slate-600">
          {t('officer.authRequiredDesc')}
        </p>
        <button
          type="button"
          onClick={onSwitchToOfficer}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-sm"
        >
          <UserCheck className="w-4 h-4" />
          {t('officer.switchBtn')}
        </button>
      </div>
    );
  }

  const handleSelectComplaint = (c) => {
    setSelectedRefId(c.reference_id);
    setNextStatus(c.status === 'Draft' ? 'Submitted' : c.status);
    setActionTaken(c.resolutionDetails?.actionTaken || '');
    setRemarks(c.resolutionDetails?.resolutionRemarks || '');
    setSupportingRef(c.resolutionDetails?.supportingReference || '');
    setErrorMsg('');
  };

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    if (!selected) return;
    if (nextStatus === 'Resolved' && (actionTaken.trim().length < 5 || remarks.trim().length < 5)) {
      setErrorMsg('Please enter both Action Taken and Resolution Remarks (min 5 chars each) before marking Resolved.');
      return;
    }
    setErrorMsg('');
    onOfficerUpdateComplaint(selected.reference_id, {
      status: nextStatus,
      actionTaken: actionTaken.trim(),
      resolutionRemarks: remarks.trim(),
      supportingReference: supportingRef.trim(),
    });
  };

  const handleReassignSubmit = (e) => {
    e.preventDefault();
    if (!selected) return;
    const targetOfficer = DEMO_OFFICERS.find((o) => o.id === reassignOfficerId);
    if (!targetOfficer) return;
    if (reassignReason.trim().length < 5) {
      setErrorMsg('Please provide a clear reassignment reason (min 5 chars) for the audit log.');
      return;
    }
    setErrorMsg('');
    onOfficerReassignComplaint(selected.reference_id, targetOfficer, reassignReason.trim());
    setReassignReason('');
  };

  const officerProfile = user.officerProfile || DEMO_OFFICERS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
            <UserCog className="w-6 h-6 text-saffron-600" />
            Officer / Admin Accountability Desk
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Signed in as <strong>{officerProfile.name}</strong> • {officerProfile.designation} ({officerProfile.department})
          </p>
        </div>
        <span className="self-start px-3 py-1 rounded-full text-xs font-bold bg-saffron-100 text-saffron-900 border border-saffron-200">
          SIMULATED OFFICER AUTH (DEMO)
        </span>
      </div>

      <DemoBanner title="Audit Trail Guarantee:">
        Every status transition, officer assignment, reassignment, and resolution logs your Officer Identity, Role, Timestamp, and Remarks into the immutable-style audit log.
      </DemoBanner>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Queue */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 font-extrabold text-xs uppercase tracking-wider text-navy-900">
            Complaint Queue ({complaints.length})
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {complaints.map((c) => {
              const ev = evaluateComplaintEscalation(c, simulatedNowMs, thresholdDays);
              const active = selected?.reference_id === c.reference_id;
              return (
                <button
                  key={c.reference_id}
                  type="button"
                  onClick={() => handleSelectComplaint(c)}
                  className={`w-full text-left p-4 transition-colors ${
                    active ? 'bg-navy-50 border-l-4 border-navy-800' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-navy-800">{c.reference_id}</span>
                    <StatusBadge status={ev.effectiveStatus} />
                  </div>
                  <div className="font-bold text-sm text-slate-900 mt-1 line-clamp-1">{c.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {c.department || c.category} • Officer: {c.assignedOfficer?.name || 'Unassigned'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Action Desk */}
        <div className="lg:col-span-7 space-y-5">
          {selected ? (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-navy-800 bg-navy-50 px-2.5 py-1 rounded">
                    {selected.reference_id}
                  </span>
                  <StatusBadge status={selected.status} size="lg" />
                </div>
                <h2 className="text-lg font-black text-navy-900">{selected.title}</h2>
                <p className="text-xs text-slate-700">{selected.description}</p>
                <div className="text-xs text-slate-500">
                  Location: <strong>{selected.location}</strong> | Current Officer:{' '}
                  <strong>{selected.assignedOfficer?.name || 'Unassigned'}</strong>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-800 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  {errorMsg}
                </div>
              )}

              {/* Status & Resolution Form */}
              <form onSubmit={handleStatusSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-navy-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indiagreen-700" />
                  Update Status & Record Action Taken / Resolution
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">New Status</label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {OFFICER_UPDATABLE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Action Taken {nextStatus === 'Resolved' && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value)}
                    placeholder="e.g. Dispatched field crew and replaced damaged valve"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Officer Remarks / Resolution Notes {nextStatus === 'Resolved' && <span className="text-red-500">*</span>}
                  </label>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter transparent officer remarks for citizen and audit log..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Supporting Work Order / Reference (Optional)
                  </label>
                  <input
                    type="text"
                    value={supportingRef}
                    onChange={(e) => setSupportingRef(e.target.value)}
                    placeholder="e.g. DEMO-WO-2026-889"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
                >
                  Save Status & Log Audit Entry
                </button>
              </form>

              {/* Assign / Reassign Form */}
              <form onSubmit={handleReassignSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-navy-900 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-saffron-600" />
                  Assign / Reassign Fictional Demo Officer (Preserves History)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Select Demo Officer</label>
                    <select
                      value={reassignOfficerId}
                      onChange={(e) => setReassignOfficerId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      {DEMO_OFFICERS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name} — {o.department}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Reassignment / Assignment Reason *</label>
                    <input
                      type="text"
                      value={reassignReason}
                      onChange={(e) => setReassignReason(e.target.value)}
                      placeholder="e.g. Jurisdictional transfer to Central Division"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-bold"
                >
                  Assign / Reassign Officer & Preserve History
                </button>
              </form>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
