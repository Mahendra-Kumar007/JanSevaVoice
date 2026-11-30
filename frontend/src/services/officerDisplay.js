/**
 * Officer display rule (product rule 4):
 * an officer's name and designation are shown only when the record is VERIFIED,
 * or when it is explicitly flagged as a fictional demo officer (which the UI
 * labels "Demo / Fictional Data"). Anything else falls back to the
 * "Officer details not available / Not verified" text, so unverified details
 * are never presented as real.
 */
export const OFFICER_NOT_VERIFIED_TEXT = 'Officer details not available / Not verified';

export function canShowOfficer(officer) {
  return Boolean(officer) && (officer.verified === true || officer.isDemoFictional === true);
}

export function officerDisplayName(officer) {
  return canShowOfficer(officer) ? officer.name : OFFICER_NOT_VERIFIED_TEXT;
}
