import { evaluateComplaintEscalation } from './escalationEngine.js';

/**
 * Derives live in-app notifications from complaint states and the simulated clock.
 * Clearly marks in-app only delivery (no SMS/WhatsApp/email/push claims).
 */
export function buildNotifications(complaints, simulatedNowMs, thresholdDays, readIds = []) {
  const readSet = new Set(readIds);
  const items = [];

  for (const c of complaints) {
    const evalResult = evaluateComplaintEscalation(c, simulatedNowMs, thresholdDays);

    if (evalResult.isDay5Reminder) {
      const id = `notif-day5-${c.reference_id}`;
      items.push({
        id,
        type: 'day5_reminder',
        severity: 'warning',
        title: `Day 5 Progress Reminder: ${c.reference_id}`,
        message: `${c.title} has been open for ${evalResult.elapsedDays} days (Demo Mode reminder). Applicable SLA: ${evalResult.slaDays} days.`,
        referenceId: c.reference_id,
        timestamp: simulatedNowMs,
        read: readSet.has(id),
        isDemo: c.isDemoData,
      });
    }

    if (evalResult.isOverdue) {
      const idOverdue = `notif-overdue-${c.reference_id}`;
      items.push({
        id: idOverdue,
        type: 'overdue',
        severity: 'danger',
        title: `Complaint Overdue: ${c.reference_id}`,
        message: `${c.title} crossed its ${evalResult.slaDays}-day deadline (${evalResult.elapsedDays} days elapsed).`,
        referenceId: c.reference_id,
        timestamp: simulatedNowMs,
        read: readSet.has(idOverdue),
        isDemo: c.isDemoData,
      });

      if (!c.escalation?.citizenApproved) {
        const idDraft = `notif-escdraft-${c.reference_id}`;
        items.push({
          id: idDraft,
          type: 'escalation_ready',
          severity: 'info',
          title: `Escalation Draft Ready: ${c.reference_id}`,
          message: `An escalation draft for ${c.escalation?.appellateAuthority || 'Grievance Redressal Officer'} is ready for your review and approval.`,
          referenceId: c.reference_id,
          timestamp: simulatedNowMs,
          read: readSet.has(idDraft),
          isDemo: c.isDemoData,
        });
      }
    }

    const latestEvent = c.timeline?.[c.timeline.length - 1];
    if (latestEvent) {
      const idStatus = `notif-status-${c.reference_id}-${latestEvent.id}`;
      items.push({
        id: idStatus,
        type: 'status_update',
        severity: c.status === 'Resolved' ? 'success' : 'neutral',
        title: `Status "${c.status}": ${c.reference_id}`,
        message: `${latestEvent.details} (By ${latestEvent.actorName})`,
        referenceId: c.reference_id,
        timestamp: new Date(latestEvent.timestamp).getTime(),
        read: readSet.has(idStatus),
        isDemo: c.isDemoData,
      });
    }
  }

  return items.sort((a, b) => Number(a.read) - Number(b.read) || b.timestamp - a.timestamp);
}
