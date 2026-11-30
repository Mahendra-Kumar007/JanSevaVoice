import React, { useMemo } from 'react';
import { Globe2, CheckCircle2, ShieldCheck, ArrowLeft } from 'lucide-react';
import DemoBanner from '../common/DemoBanner';
import { DEPARTMENTS } from '../../data/portalsData';
import { evaluateComplaintEscalation } from '../../services/escalationEngine';

export default function PublicTransparencyView({
  complaints,
  simulatedNowMs,
  thresholdDays,
  onBackToAuth,
  isAuthenticated,
}) {
  const summary = useMemo(() => {
    const deptRows = DEPARTMENTS.map((d) => {
      const items = complaints.filter((c) => (c.department || c.category) === d.id);
      const resolved = items.filter((c) => c.status === 'Resolved').length;
      const overdue = items.filter((c) => evaluateComplaintEscalation(c, simulatedNowMs, thresholdDays).isOverdue).length;
      const pending = items.filter((c) => !['Resolved', 'Rejected', 'Draft'].includes(c.status)).length - overdue;
      return {
        department: d.labelEn,
        total: items.length,
        resolved,
        pending: Math.max(0, pending),
        overdue,
      };
    }).filter((r) => r.total > 0);

    // Anonymized published resolution records (strips personal citizen names/contact info)
    const publishedResolutions = complaints
      .filter((c) => c.status === 'Resolved' && c.resolutionDetails)
      .map((c) => ({
        referenceId: c.reference_id,
        department: c.department || c.category,
        title: c.title,
        resolvedAt: c.resolutionDetails.resolvedAt,
        actionTaken: c.resolutionDetails.actionTaken,
        officerDesignation: c.resolutionDetails.officerDesignation,
        resolvedByName: c.resolutionDetails.resolvedByName,
        isDemo: c.isDemoData,
      }));

    return { deptRows, publishedResolutions };
  }, [complaints, simulatedNowMs, thresholdDays]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
            <Globe2 className="w-6 h-6 text-indiagreen-700" />
            Public Transparency & Accountability Ledger
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Anonymized department aggregates and published demo resolution summaries. Personal citizen identities are excluded.
          </p>
        </div>
        {!isAuthenticated && onBackToAuth && (
          <button
            type="button"
            onClick={onBackToAuth}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign-In
          </button>
        )}
      </div>

      <DemoBanner title="DEMO DATA – NOT OFFICIAL GOVERNMENT RECORDS:">
        Public transparency metrics below reflect demonstration data and local browser test drafts only. No personal citizen information is published and delayed records do not imply officer misconduct.
      </DemoBanner>

      {/* Department-Wise Aggregated Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 font-extrabold text-sm text-navy-900">
          Department-Wise Anonymized Aggregates (Demo)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
                <th className="py-3 px-5">Department</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-right">Resolved</th>
                <th className="py-3 px-4 text-right">Pending</th>
                <th className="py-3 px-4 text-right">Overdue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.deptRows.map((row) => (
                <tr key={row.department} className="hover:bg-slate-50">
                  <td className="py-3 px-5 font-bold text-navy-900">{row.department}</td>
                  <td className="py-3 px-4 text-right font-semibold">{row.total}</td>
                  <td className="py-3 px-4 text-right font-bold text-indiagreen-700">{row.resolved}</td>
                  <td className="py-3 px-4 text-right font-bold text-saffron-600">{row.pending}</td>
                  <td className="py-3 px-4 text-right font-bold text-red-600">{row.overdue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Published Resolution Summaries */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indiagreen-700" />
            Published Resolution Records (Citizen Identity Anonymized)
          </h2>
        </div>

        {summary.publishedResolutions.length === 0 ? (
          <p className="text-xs text-slate-500">No resolved records published yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {summary.publishedResolutions.map((res) => (
              <div key={res.referenceId} className="rounded-xl border border-slate-200 p-4 bg-slate-50 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-navy-800">{res.referenceId}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indiagreen-100 text-indiagreen-800 font-bold text-[10px]">
                    <CheckCircle2 className="w-3 h-3" /> Resolved (Demo)
                  </span>
                </div>
                <div className="font-bold text-slate-900">{res.title}</div>
                <div className="text-slate-600">
                  <strong>Action Taken:</strong> {res.actionTaken}
                </div>
                <div className="text-slate-500">
                  <strong>Resolved By:</strong> {res.resolvedByName} ({res.officerDesignation}) •{' '}
                  {new Date(res.resolvedAt).toLocaleDateString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
