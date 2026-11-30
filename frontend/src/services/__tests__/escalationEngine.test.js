import { describe, it, expect } from 'vitest';
import { evaluateComplaintEscalation } from '../escalationEngine.js';
import { canShowOfficer, officerDisplayName, OFFICER_NOT_VERIFIED_TEXT } from '../officerDisplay.js';

const DAY = 86400000;
const NOW = Date.UTC(2026, 10, 28);

const record = (overrides = {}) => ({
  reference_id: 'JSV-TEST-1',
  status: 'Assigned',
  citizen_name: 'Test Citizen',
  category: 'Roads',
  department: 'Roads & Infrastructure',
  location: 'Ward 5',
  description: 'Test complaint',
  demoSimulatedSubmission: true,
  ...overrides,
});
const aged = (days, overrides = {}) =>
  record({ submittedAt: new Date(NOW - days * DAY).toISOString(), ...overrides });
const run = (c) => evaluateComplaintEscalation(c, NOW, 10);

describe('escalationEngine', () => {
  it('keeps the official timer inactive for a local draft', () => {
    const r = run(record({ status: 'Draft' }));
    expect(r.timerActive).toBe(false);
    expect(r.isOverdue).toBe(false);
    expect(r.isDay5Reminder).toBe(false);
  });

  it('does not start a timer when there is no submission time', () => {
    const r = run(record({ status: 'Submitted', demoSimulatedSubmission: false }));
    expect(r.timerActive).toBe(false);
  });

  it('raises the Day-5 reminder at 5 days but is not yet overdue', () => {
    const r = run(aged(5));
    expect(r.isDay5Reminder).toBe(true);
    expect(r.isOverdue).toBe(false);
  });

  it('is not overdue at 9 days and is overdue at 10 days (default threshold)', () => {
    expect(run(aged(9)).isOverdue).toBe(false);
    expect(run(aged(10)).isOverdue).toBe(true);
  });

  it('lets a verified 7-day SLA make a complaint overdue earlier than 10 days', () => {
    const r = run(aged(8, { verifiedServiceSlaDays: 7 }));
    expect(r.slaDays).toBe(7);
    expect(r.isOverdue).toBe(true);
  });

  it('lets a verified 15-day SLA delay the overdue state beyond 10 days', () => {
    const r = run(aged(12, { verifiedServiceSlaDays: 15 }));
    expect(r.slaDays).toBe(15);
    expect(r.isOverdue).toBe(false);
  });

  it('never reports a terminal complaint as overdue', () => {
    for (const status of ['Resolved', 'Rejected', 'Escalated']) {
      expect(run(aged(12, { status })).isOverdue).toBe(false);
    }
  });

  it('marks every generated escalation draft as not officially filed', () => {
    const r = run(aged(12));
    expect(r.generatedDraft).toContain('NOT OFFICIALLY FILED');
  });

  it('uses the not-verified text in the draft when no officer is recorded', () => {
    const r = run(aged(12, { assignedOfficer: null }));
    expect(r.generatedDraft).toContain(OFFICER_NOT_VERIFIED_TEXT);
  });

  it('hides an unverified, non-demo officer name in the draft', () => {
    const r = run(aged(12, { assignedOfficer: { name: 'Real Looking Name', designation: 'Engineer' } }));
    expect(r.generatedDraft).not.toContain('Real Looking Name');
    expect(r.generatedDraft).toContain(OFFICER_NOT_VERIFIED_TEXT);
  });
});

describe('officerDisplay', () => {
  it('shows verified officers and flagged demo officers only', () => {
    expect(canShowOfficer({ name: 'A', verified: true })).toBe(true);
    expect(canShowOfficer({ name: 'B (Demo)', verified: false, isDemoFictional: true })).toBe(true);
    expect(canShowOfficer({ name: 'C' })).toBe(false);
    expect(canShowOfficer(null)).toBe(false);
  });
  it('falls back to the not-verified text', () => {
    expect(officerDisplayName(undefined)).toBe(OFFICER_NOT_VERIFIED_TEXT);
    expect(officerDisplayName({ name: 'C' })).toBe(OFFICER_NOT_VERIFIED_TEXT);
  });
});
