import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { canShowOfficer } from '../../services/officerDisplay';
import {
  Search,
  UserCheck,
  Building2,
  MapPin,
  Calendar,
  FileCheck2,
  ArrowLeft,
  Info,
  AlertTriangle,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import TimelineView from './TimelineView';
import EscalationPanel from './EscalationPanel';
import { COMPLAINT_STATUSES, DEPARTMENTS } from '../../data/portalsData';
import { evaluateComplaintEscalation } from '../../services/escalationEngine';

export default function ComplaintTracker({
  complaints,
  selectedReferenceId,
  onSelectReferenceId,
  simulatedNowMs,
  thresholdDays,
  onApproveEscalation,
  onSimulateSubmission,
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');

  useEffect(() => {
    if (selectedReferenceId && !search) {
      // Keep selection open directly
    }
  }, [selectedReferenceId, search]);

  const enriched = useMemo(() => {
    return complaints.map((c) => {
      const ev = evaluateComplaintEscalation(c, simulatedNowMs, thresholdDays);
      return { complaint: c, evaluation: ev };
    });
  }, [complaints, simulatedNowMs, thresholdDays]);

  const filtered = useMemo(() => {
    return enriched.filter(({ complaint, evaluation }) => {
      if (statusFilter !== 'All' && evaluation.effectiveStatus !== statusFilter) return false;
      if (deptFilter !== 'All' && (complaint.department || complaint.category) !== deptFilter) return false;
      if (sourceFilter === 'demo' && !complaint.isDemoData) return false;
      if (sourceFilter === 'local' && complaint.isDemoData) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        complaint.reference_id?.toLowerCase().includes(q) ||
        complaint.title?.toLowerCase().includes(q) ||
        complaint.citizen_name?.toLowerCase().includes(q) ||
        complaint.location?.toLowerCase().includes(q) ||
        (complaint.department || complaint.category)?.toLowerCase().includes(q)
      );
    });
  }, [enriched, search, statusFilter, deptFilter, sourceFilter]);

  const selectedEntry = enriched.find(
    (e) => e.complaint.reference_id.toUpperCase() === (selectedReferenceId || '').toUpperCase()
  );

  if (selectedEntry) {
    const { complaint: c, evaluation: ev } = selectedEntry;
    const officer = canShowOfficer(c.assignedOfficer) ? c.assignedOfficer : null;
    const resolution = c.resolutionDetails;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectReferenceId(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-navy-900"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('track.backBtn')}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-navy-900 text-white">
              {c.reference_id}
            </span>
            <StatusBadge status={ev.effectiveStatus} size="lg" />
          </div>
        </div>

        {/* Source Distinction Banner */}
        <div
          className={`rounded-xl border p-4 text-xs flex items-start gap-3 ${
            c.isDemoData
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-navy-50 border-navy-200 text-navy-900'
          }`}
        >
          {c.isDemoData ? (
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <strong>
              {c.isDemoData
                ? 'DEMO DATA – NOT OFFICIAL GOVERNMENT RECORDS:'
                : `${c.submissionSourceLabel || 'Draft / Saved in JanSeva Voice'}${c.syncState ? ' · ' + (c.syncState === 'synced' ? t('track.synced') : t('track.localOnly')) : ''}:`}
            </strong>{' '}
            {c.isDemoData
              ? 'All officer names, designations, and resolution records on this sample entry are fictional for hackathon demonstration.'
              : 'Saved locally in your browser. Not officially transmitted to any government department.'}
          </div>
          {c.status === 'Draft' && onSimulateSubmission && (
            <button
              type="button"
              onClick={() => onSimulateSubmission(c.reference_id)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-[11px]"
            >
              Simulate Demo Intake (Start Timer)
            </button>
          )}
        </div>

        {/* Core Complaint Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-xl font-black text-navy-900">{c.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 font-bold block">Department</span>
              <span className="font-bold text-slate-900">{c.department || c.category}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Citizen Name</span>
              <span className="font-semibold text-slate-900">{c.citizen_name}</span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Created / Submitted</span>
              <span className="font-semibold text-slate-900">
                {new Date(c.submittedAt || c.created_at).toLocaleDateString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-bold block">Last Updated</span>
              <span className="font-semibold text-slate-900">
                {new Date(c.lastUpdatedAt || c.created_at).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{c.description}</div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-navy-600" />
            <span>Location: {c.location}</span>
          </div>
        </div>

        {/* Officer Accountability + Resolution Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assigned Officer Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-navy-700" />
                Assigned Officer Accountability
              </h3>
              {officer?.isDemoFictional && (
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                  Demo / Fictional Data
                </span>
              )}
            </div>

            {officer ? (
              <div className="space-y-2 text-xs bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div>
                  <span className="text-slate-500 font-bold">Full Name:</span>{' '}
                  <span className="font-extrabold text-slate-900">{officer.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold">Designation:</span>{' '}
                  <span className="font-semibold text-slate-800">{officer.designation}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {officer.department} — {officer.officeLocation}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold">Official Contact:</span>{' '}
                  <span className="text-slate-700">{officer.contactDisplay}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    Assigned On: {new Date(officer.assignedAt || c.created_at).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs font-semibold text-slate-600">
                Officer details not available / Not verified
              </div>
            )}
          </div>

          {/* Dedicated Resolution Details Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indiagreen-700" />
              Resolution Details
            </h3>

            {c.status === 'Resolved' && resolution ? (
              <div className="space-y-2 text-xs bg-indiagreen-50/60 rounded-xl p-4 border border-indiagreen-500/30">
                <div>
                  <span className="text-slate-600 font-bold">Resolved By:</span>{' '}
                  <span className="font-extrabold text-slate-900">{resolution.resolvedByName}</span>
                </div>
                <div>
                  <span className="text-slate-600 font-bold">Designation & Dept:</span>{' '}
                  <span className="font-semibold text-slate-800">
                    {resolution.officerDesignation} ({resolution.department})
                  </span>
                </div>
                <div>
                  <span className="text-slate-600 font-bold">Resolution Date & Time:</span>{' '}
                  <span className="font-mono text-slate-800">
                    {new Date(resolution.resolvedAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-600 font-bold">Action Taken:</span>
                  <p className="text-slate-800 mt-0.5">{resolution.actionTaken}</p>
                </div>
                <div>
                  <span className="text-slate-600 font-bold">Resolution Remarks:</span>
                  <p className="text-slate-800 mt-0.5">{resolution.resolutionRemarks}</p>
                </div>
                {resolution.supportingReference && (
                  <div>
                    <span className="text-slate-600 font-bold">Supporting Evidence / Ref:</span>{' '}
                    <span className="font-mono text-navy-800">{resolution.supportingReference}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600">
                Resolution details will appear here once an authorized officer records action taken and resolution remarks.
              </div>
            )}
          </div>
        </div>

        {/* Escalation Panel */}
        <EscalationPanel
          complaint={c}
          simulatedNowMs={simulatedNowMs}
          thresholdDays={thresholdDays}
          onApproveEscalation={onApproveEscalation}
        />

        {/* Complete Timeline & Audit Log */}
        <TimelineView complaint={c} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900">{t('track.title')}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {t('track.subtitle')}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("track.searchPlaceholder")}
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="All">{t("track.allStatuses")}</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
          >
            <option value="All">{t("track.allDepts")}</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.labelEn}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by record source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
          >
            <option value="All">{t("track.allSources")}</option>
            <option value="local">{t("track.localOnly")}</option>
            <option value="demo">{t("track.demoRecords")}</option>
          </select>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching complaints found"
          description="Try clearing your filters or searching for JSV-DEMO-1001, JSV-DEMO-1002, or JSV-DEMO-1003."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filtered.map(({ complaint: c, evaluation: ev }) => (
            <div
              key={c.reference_id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-navy-300 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-navy-50 text-navy-800 border border-navy-200">
                    {c.reference_id}
                  </span>
                  <StatusBadge status={ev.effectiveStatus} />
                  {c.isDemoData ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      DEMO DATA – NOT OFFICIAL
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Draft / Saved in JanSeva Voice
                    </span>
                  )}
                  {ev.isDay5Reminder && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-saffron-100 text-saffron-800">
                      Day {ev.elapsedDays} Reminder
                    </span>
                  )}
                </div>

                <h3 className="font-extrabold text-base text-navy-900 truncate">{c.title}</h3>
                <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Dept: {c.department || c.category}</span>
                  <span>Location: {c.location}</span>
                  <span>
                    Officer: {canShowOfficer(c.assignedOfficer) ? c.assignedOfficer.name : t("track.officerNotVerified")}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectReferenceId(c.reference_id)}
                className="shrink-0 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
              >
                {t('track.viewDetails')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
