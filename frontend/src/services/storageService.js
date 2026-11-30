import { buildInitialDemoComplaints } from '../data/demoData.js';

const KEYS = {
  USER: 'janseva_voice_user_v2',
  COMPLAINTS: 'janseva_voice_complaints_v2',
  CLOCK_OFFSET_DAYS: 'janseva_voice_clock_offset_days_v2',
  NOTIFICATIONS_READ: 'janseva_voice_notifications_read_v2',
  ESCALATION_THRESHOLD: 'janseva_voice_escalation_threshold_v2',
};

export function loadUserSession() {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUserSession(user) {
  try {
    if (!user) {
      localStorage.removeItem(KEYS.USER);
    } else {
      localStorage.setItem(KEYS.USER, JSON.stringify(user));
    }
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadComplaints() {
  try {
    const raw = localStorage.getItem(KEYS.COMPLAINTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh demo dataset
  }
  const initial = buildInitialDemoComplaints(Date.now());
  saveComplaints(initial);
  return initial;
}

export function saveComplaints(complaints) {
  try {
    localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(complaints));
  } catch {
    // Ignore quota errors
  }
}

export function resetAllDemoComplaints() {
  const fresh = buildInitialDemoComplaints(Date.now());
  saveComplaints(fresh);
  saveClockOffsetDays(0);
  saveReadNotificationIds([]);
  return fresh;
}

export function loadClockOffsetDays() {
  try {
    const val = Number(localStorage.getItem(KEYS.CLOCK_OFFSET_DAYS));
    return Number.isFinite(val) && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

export function saveClockOffsetDays(days) {
  try {
    localStorage.setItem(KEYS.CLOCK_OFFSET_DAYS, String(Math.max(0, Number(days) || 0)));
  } catch {
    // Ignore
  }
}

export function loadEscalationThreshold() {
  try {
    const val = Number(localStorage.getItem(KEYS.ESCALATION_THRESHOLD));
    return Number.isFinite(val) && val >= 1 ? val : 10;
  } catch {
    return 10;
  }
}

export function saveEscalationThreshold(days) {
  try {
    localStorage.setItem(KEYS.ESCALATION_THRESHOLD, String(Math.max(1, Math.min(60, Number(days) || 10))));
  } catch {
    // Ignore
  }
}

export function loadReadNotificationIds() {
  try {
    const raw = localStorage.getItem(KEYS.NOTIFICATIONS_READ);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveReadNotificationIds(ids) {
  try {
    localStorage.setItem(KEYS.NOTIFICATIONS_READ, JSON.stringify(ids));
  } catch {
    // Ignore
  }
}

export function generateLocalReferenceId(existingComplaints = []) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  for (let attempt = 0; attempt < 15; attempt++) {
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `JSV-${y}${m}${d}-${suffix}`;
    if (!existingComplaints.some((c) => c.reference_id === candidate)) {
      return candidate;
    }
  }
  return `JSV-${y}${m}${d}-${Date.now().toString().slice(-6)}`;
}

/**
 * Role-based access check for Officer/Admin mutations.
 */
export function assertOfficerRole(user) {
  if (!user || user.role !== 'officer') {
    throw new Error(
      'Access Denied: Only authorized Officer/Admin demo roles may assign officers, update complaint status, or record resolutions.'
    );
  }
}
