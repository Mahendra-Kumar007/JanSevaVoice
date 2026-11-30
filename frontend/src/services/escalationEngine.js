import { officerDisplayName } from './officerDisplay.js';
/**
 * Configurable 10-Day Smart Escalation Engine for JanSeva Voice.
 *
 * Key Integrity Rules:
 * 1. Official timer MUST begin only after verified official submission (or explicit demo simulation submission),
 *    NEVER after creating a local Draft.
 * 2. A verified statutory/service deadline overrides the 10-day demo fallback threshold.
 * 3. Day 5 triggers an in-app progress reminder in demo mode.
 * 4. Crossing the applicable deadline marks the complaint Overdue and prepares an editable Escalation Draft
 *    for citizen review and approval.
 * 5. Never claim an escalation was officially filed externally unless an authorized integration confirms it.
 */

export const DEFAULT_DEMO_THRESHOLD_DAYS = 10;
export const DAY_5_REMINDER_DAYS = 5;

const TERMINAL_STATUSES = new Set(['Resolved', 'Rejected', 'Escalated']);

export function evaluateComplaintEscalation(complaint, simulatedNowMs, defaultThresholdDays = DEFAULT_DEMO_THRESHOLD_DAYS) {
  const isDraft = complaint.status === 'Draft' || (!complaint.submittedAt && !complaint.officialSubmissionVerified && !complaint.demoSimulatedSubmission);

  if (isDraft || !complaint.submittedAt) {
    return {
      timerActive: false,
      effectiveStatus: complaint.status,
      elapsedDays: 0,
      slaDays: complaint.verifiedServiceSlaDays || defaultThresholdDays,
      slaSource: complaint.verifiedServiceSlaDays
        ? complaint.verifiedServiceSlaSource || `Service Charter SLA (${complaint.verifiedServiceSlaDays} days)`
        : `Configurable ${defaultThresholdDays}-Day Demo Threshold (Inactive for Drafts)`,
      daysRemaining: null,
      isDay5Reminder: false,
      isOverdue: false,
      needsEscalationReview: false,
      timerInactiveReason:
        'Official timer is inactive because this record is a local draft ("Draft / Saved in JanSeva Voice"). Official timers start only upon verified official submission.',
      generatedDraft: '',
    };
  }

  const submittedMs = new Date(complaint.submittedAt).getTime();
  const elapsedMs = Math.max(0, simulatedNowMs - submittedMs);
  const elapsedDays = Math.floor(elapsedMs / 86400000);

  const hasVerifiedSla = Number.isFinite(complaint.verifiedServiceSlaDays) && complaint.verifiedServiceSlaDays > 0;
  const slaDays = hasVerifiedSla ? complaint.verifiedServiceSlaDays : defaultThresholdDays;
  const slaSource = hasVerifiedSla
    ? complaint.verifiedServiceSlaSource || `Verified Service SLA (${slaDays} days — overrides ${defaultThresholdDays}-day demo threshold)`
    : `Configurable ${defaultThresholdDays}-Day Demo Fallback Threshold (No verified service-specific deadline attached)`;

  const isTerminal = TERMINAL_STATUSES.has(complaint.status);
  const isOverdue = !isTerminal && elapsedDays >= slaDays;
  const isDay5Reminder = !isTerminal && !isOverdue && elapsedDays >= DAY_5_REMINDER_DAYS;
  const daysRemaining = isTerminal ? 0 : Math.max(0, slaDays - elapsedDays);

  let effectiveStatus = complaint.status;
  if (isOverdue) {
    effectiveStatus = 'Overdue';
  }

  const generatedDraft = buildEscalationDraft(complaint, {
    elapsedDays,
    slaDays,
    slaSource,
    simulatedNowMs,
  });

  return {
    timerActive: true,
    effectiveStatus,
    elapsedDays,
    slaDays,
    slaSource,
    daysRemaining,
    isDay5Reminder,
    isOverdue,
    needsEscalationReview: isOverdue && !complaint.escalation?.citizenApproved,
    timerInactiveReason: null,
    generatedDraft,
  };
}

export function buildEscalationDraft(complaint, meta) {
  const officerName = officerDisplayName(complaint.assignedOfficer);
  const authority =
    complaint.escalation?.appellateAuthority ||
    `Grievance Redressal Officer / Appellate Authority (${complaint.department || complaint.category})`;
  const dateStr = new Date(meta.simulatedNowMs).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return `[DRAFT FOR CITIZEN REVIEW — NOT OFFICIALLY FILED]
Date: ${dateStr}
To: ${authority}
Subject: Escalation Request for Pending Grievance ${complaint.reference_id} (${complaint.department || complaint.category})

Respected Sir/Madam,

I am writing to request a supervisory review of my grievance referenced below, which has remained unresolved for ${meta.elapsedDays} day(s), crossing the applicable timeline (${meta.slaDays} days — ${meta.slaSource}).

- Reference ID: ${complaint.reference_id}
- Title: ${complaint.title || `${complaint.category} Grievance`}
- Department: ${complaint.department || complaint.category}
- Location: ${complaint.location}
- Submitted On: ${new Date(complaint.submittedAt).toLocaleDateString('en-IN')}
- Current Recorded Status: ${complaint.status}
- Assigned Officer (if recorded): ${officerName}

Summary of Issue:
${complaint.description}

Request:
Kindly review the current status and direct the concerned section to share an update or resolution timeline.

Submitted for review via JanSeva Voice (MVP Demo Draft — Citizen must submit via official government portal unless an authorized integration is active).
Citizen Name: ${complaint.citizen_name}`;
}
