/**
 * Verified official Indian public grievance, scheme, and emergency portals.
 * Only include well-known verified government portals and helplines.
 */

export const OFFICIAL_GRIEVANCE_PORTALS = [
  {
    name: 'CPGRAMS (Centralized Public Grievance Redress And Monitoring System)',
    authority: 'Department of Administrative Reforms & Public Grievances (DARPG), Govt. of India',
    url: 'https://pgportal.gov.in/',
    scope: 'Central & State government ministries/departments grievances and appeals',
  },
  {
    name: 'UMANG Portal',
    authority: 'Ministry of Electronics & Information Technology (MeitY)',
    url: 'https://web.umang.gov.in/',
    scope: 'Unified mobile/web access to central & state e-Governance services',
  },
  {
    name: 'National Consumer Helpline (NCH)',
    authority: 'Department of Consumer Affairs, Govt. of India',
    url: 'https://consumerhelpline.gov.in/',
    scope: 'Consumer disputes, utility billing issues, and service deficiency (Helpline: 1915)',
  },
];

export const OFFICIAL_POLICE_PORTALS = [
  {
    name: 'Emergency Response Support System (ERSS)',
    contact: 'Dial 112 (24x7 Pan-India Emergency)',
    url: 'https://112.gov.in/',
    scope: 'Immediate police, fire, or medical emergency assistance',
  },
  {
    name: 'National Cyber Crime Reporting Portal',
    contact: 'Helpline 1930',
    url: 'https://cybercrime.gov.in/',
    scope: 'Financial fraud, online harassment, and cyber offences',
  },
  {
    name: 'Digital Police Portal (CCTNS)',
    contact: 'Ministry of Home Affairs',
    url: 'https://digitalpolice.gov.in/',
    scope: 'Citizen services directory and links to State/UT Police portals',
  },
];

export const DEPARTMENTS = [
  {
    id: 'Roads & Infrastructure',
    backendCategory: 'Roads',
    labelEn: 'Roads & Infrastructure',
    labelHi: 'सड़क और बुनियादी ढांचा',
    desc: 'Potholes, broken roads, footpaths, traffic signage',
    charterSlaDays: null, // Uses configurable 10-day demo fallback unless specified
  },
  {
    id: 'Water Supply',
    backendCategory: 'Water Supply',
    labelEn: 'Water Supply',
    labelHi: 'जल आपूर्ति',
    desc: 'Pipeline leakage, contaminated supply, low pressure',
    charterSlaDays: 7, // Illustrative demo Citizen Charter SLA override
    charterSource: 'Demo Sample Municipal Water Charter (7-Day SLA)',
  },
  {
    id: 'Sanitation & Garbage',
    backendCategory: 'Garbage',
    labelEn: 'Sanitation & Garbage',
    labelHi: 'स्वच्छता और कचरा प्रबंधन',
    desc: 'Missed waste collection, open dumping, public hygiene',
    charterSlaDays: 5,
    charterSource: 'Demo Sample Sanitation Service Charter (5-Day SLA)',
  },
  {
    id: 'Drainage & Sewage',
    backendCategory: 'Drainage',
    labelEn: 'Drainage & Sewage',
    labelHi: 'जल निकासी और सीवेज',
    desc: 'Blocked storm drains, sewage overflow, waterlogging',
    charterSlaDays: null,
  },
  {
    id: 'Streetlights & Electricity',
    backendCategory: 'Streetlights',
    labelEn: 'Streetlights & Electricity',
    labelHi: 'स्ट्रीटलाइट और बिजली',
    desc: 'Non-working streetlamps, exposed cables, dark zones',
    charterSlaDays: 7,
    charterSource: 'Demo Sample Streetlight Maintenance SLA (7-Day SLA)',
  },
  {
    id: 'Public Health & Civic',
    backendCategory: 'Other',
    labelEn: 'Public Health & Civic',
    labelHi: 'जन स्वास्थ्य और नागरिक सेवाएं',
    desc: 'Vector control, dispensary issues, public sanitation facilities',
    charterSlaDays: null,
  },
  {
    id: 'Education & Welfare',
    backendCategory: 'Other',
    labelEn: 'Education & Welfare',
    labelHi: 'शिक्षा और जन कल्याण',
    desc: 'School facilities, scholarship desk queries, ration/welfare centers',
    charterSlaDays: null,
  },
  {
    id: 'Other',
    backendCategory: 'Other',
    labelEn: 'Other Civic Issue',
    labelHi: 'अन्य नागरिक समस्या',
    desc: 'General civic grievances not listed above',
    charterSlaDays: null,
  },
];

export const COMPLAINT_STATUSES = [
  'Draft',
  'Submitted',
  'Assigned',
  'Under Review',
  'Action Taken',
  'Resolved',
  'Rejected',
  'Escalated',
  'Overdue',
];

export function mapDepartmentToBackendCategory(department) {
  const found = DEPARTMENTS.find((d) => d.id === department || d.backendCategory === department);
  return found ? found.backendCategory : 'Other';
}
