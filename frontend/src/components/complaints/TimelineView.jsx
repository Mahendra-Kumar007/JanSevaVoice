import React, { useState } from 'react';
import { CheckCircle2, Clock, ArrowRightLeft, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';

export default function TimelineView({ complaint }) {
  const [showAudit, setShowAudit] = useState(false);
  const timeline = complaint.timeline || [];
  const reassignments = complaint.reassignmentHistory || [];
  const auditLog = complaint.auditLog || [];

  return (
    <div className="space-y-5">
      {/* 7-Stage Activity Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider mb-4">
          Complete Activity Timeline
        </h3>

        {timeline.length === 0 ? (
          <p className="text-xs text-slate-500">No timeline events recorded yet.</p>
        ) : (
          <ol className="relative border-l-2 border-navy-200 ml-3 space-y-5">
            {timeline.map((event) => {
              const isResolved = event.stage === 'Resolved';
              const isReassigned = event.stage === 'Reassigned';
              return (
                <li key={event.id} className="ml-5">
                  <span
                    className={`absolute -left-2.5 flex items-center justify-center w-5 h-5 rounded-full ring-4 ring-white ${
                      isResolved
                        ? 'bg-indiagreen-600 text-white'
                        : isReassigned
                        ? 'bg-saffron-500 text-white'
                        : 'bg-navy-700 text-white'
                    }`}
                  >
                    {isResolved ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : isReassigned ? (
                      <ArrowRightLeft className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-navy-900">{event.stage}</span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {new Date(event.timestamp).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{event.details}</p>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Recorded by: <strong>{event.actorName}</strong> ({event.actorRole})
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {/* Officer Reassignment History */}
      {reassignments.length > 0 && (
        <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-5">
          <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2 mb-3">
            <ArrowRightLeft className="w-4 h-4 text-amber-700" />
            Officer Reassignment History (Preserved)
          </h3>
          <div className="space-y-3">
            {reassignments.map((item, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-amber-200 p-3.5 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {item.previousOfficer} &rarr; {item.newOfficer}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {new Date(item.reassignedAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="text-slate-600">
                  Previous: {item.previousDesignation || 'Officer'} | New: {item.newDesignation || 'Officer'}
                </div>
                <div className="text-slate-700">
                  <strong>Reason:</strong> {item.reason}
                </div>
                <div className="text-[11px] text-slate-500">Authorized by: {item.reassignedBy}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Immutable-style Audit Log */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAudit((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-extrabold text-navy-900 bg-slate-50 hover:bg-slate-100"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-navy-700" />
            Immutable-Style Accountability Audit Log ({auditLog.length} entries)
          </span>
          {showAudit ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showAudit && (
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Timestamp</th>
                  <th className="py-2 pr-3">Actor & Role</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Transition</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLog.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2 pr-3 font-mono text-[11px] whitespace-nowrap text-slate-500">
                      {new Date(entry.timestamp).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <span className="font-semibold text-slate-800">{entry.actorName}</span>{' '}
                      <span className="text-slate-500">({entry.actorRole})</span>
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-navy-700">{entry.action}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      {entry.fromStatus ? `${entry.fromStatus} → ${entry.toStatus}` : entry.toStatus}
                    </td>
                    <td className="py-2 text-slate-600">{entry.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
