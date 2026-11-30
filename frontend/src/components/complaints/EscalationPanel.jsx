import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2, Send, Info } from 'lucide-react';
import { evaluateComplaintEscalation } from '../../services/escalationEngine';

export default function EscalationPanel({
  complaint,
  simulatedNowMs,
  thresholdDays,
  onApproveEscalation,
}) {
  const evaluation = evaluateComplaintEscalation(complaint, simulatedNowMs, thresholdDays);
  const [draftText, setDraftText] = useState(
    complaint.escalation?.draftText || evaluation.generatedDraft || ''
  );

  useEffect(() => {
    setDraftText(complaint.escalation?.draftText || evaluation.generatedDraft || '');
  }, [complaint.reference_id, complaint.escalation?.draftText, evaluation.generatedDraft]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-saffron-600" />
          Smart Escalation & Deadline Accountability
        </h3>
        {evaluation.timerActive ? (
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              evaluation.isOverdue
                ? 'bg-red-100 text-red-800 border border-red-200'
                : evaluation.isDay5Reminder
                ? 'bg-saffron-100 text-saffron-800 border border-saffron-200'
                : 'bg-navy-50 text-navy-800 border border-navy-200'
            }`}
          >
            Day {evaluation.elapsedDays} of {evaluation.slaDays}
          </span>
        ) : (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Timer Inactive (Local Draft)
          </span>
        )}
      </div>

      {/* Deadline Explanation */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 space-y-1">
        <div>
          <strong>Applicable Deadline Source:</strong> {evaluation.slaSource}
        </div>
        {!evaluation.timerActive ? (
          <div className="text-amber-800 font-semibold flex items-start gap-1.5 pt-1">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{evaluation.timerInactiveReason}</span>
          </div>
        ) : (
          <div>
            <strong>Elapsed Time (with Simulated Clock):</strong> {evaluation.elapsedDays} day(s) |{' '}
            <strong>Remaining:</strong> {evaluation.daysRemaining} day(s)
          </div>
        )}
      </div>

      {/* Day 5 Demo Reminder */}
      {evaluation.isDay5Reminder && (
        <div className="rounded-xl bg-saffron-50 border border-saffron-200 p-3.5 text-xs text-saffron-900 flex items-start gap-2.5">
          <Clock className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
          <div>
            <strong>Day 5 Demo Progress Reminder:</strong> This grievance has been active for {evaluation.elapsedDays} days without resolution. No misconduct is inferred from processing time alone; you may monitor updates until the {evaluation.slaDays}-day threshold.
          </div>
        </div>
      )}

      {/* Overdue & Escalation Draft Review */}
      {evaluation.isOverdue && (
        <div className="space-y-3 rounded-xl bg-red-50/70 border border-red-200 p-4">
          <div className="flex items-start gap-2.5 text-xs text-red-900">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong>Marked Overdue (Crossed {evaluation.slaDays}-Day Deadline):</strong>{' '}
              An escalation draft for <strong>{complaint.escalation?.appellateAuthority || 'Grievance Redressal Officer'}</strong> is ready below. Review and edit before approving.
            </div>
          </div>

          <textarea
            rows={8}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            aria-label="Editable escalation draft"
            className="w-full p-3 rounded-xl border border-red-200 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-200"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-600">
              * Simulated escalation approval only. Not officially filed with a government portal unless integrated.
            </span>
            <button
              type="button"
              onClick={() => onApproveEscalation(complaint.reference_id, draftText)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold"
            >
              <Send className="w-3.5 h-3.5" />
              Approve Escalation Draft (Demo)
            </button>
          </div>
        </div>
      )}

      {/* Already Escalated */}
      {complaint.status === 'Escalated' && (
        <div className="rounded-xl bg-purple-50 border border-purple-200 p-4 text-xs text-purple-900 space-y-2">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4 text-purple-700" />
            Citizen Approved Demo Escalation ({new Date(complaint.escalation?.approvedAt || complaint.lastUpdatedAt).toLocaleString('en-IN')})
          </div>
          <p className="text-purple-800">
            <strong>Notice:</strong> Marked "Escalated" in JanSeva Voice Demo. External filing requires an authorized government portal integration (e.g., CPGRAMS).
          </p>
        </div>
      )}
    </div>
  );
}
