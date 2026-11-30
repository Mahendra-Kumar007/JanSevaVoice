/**
 * Structured Government Scheme Directory for JanSeva Voice.
 *
 * STRICT INTEGRITY RULE:
 * - Never fabricate scheme names, eligibility numbers, payout amounts, or deadlines.
 * - Real flagship schemes include verified high-level descriptions and official .gov.in/.nic.in URLs,
 *   directing citizens to check current authority notifications for exact amounts and deadlines.
 * - Unverified demo/illustrative entries are explicitly flagged with `isUnverifiedDemoSample: true`.
 */

export const SCHEME_CATEGORIES = [
  'All',
  'Education',
  'Scholarship',
  'Agriculture',
  'Employment',
  'Women & Child Welfare',
  'Health',
  'Housing',
  'Pension & Social Welfare',
];

export const SCHEMES_DATA = [
  {
    id: 'sch-pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    nameHi: 'प्रधानमंत्री किसान सम्मान निधि',
    category: 'Agriculture',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    purpose: 'Income support scheme to assist landholding farmer families with agricultural and domestic needs.',
    eligibilitySummary:
      'Landholding farmer families subject to exclusion criteria (such as institutional landholders, constitutional post holders, and income-tax payers) as notified in official PM-KISAN guidelines.',
    benefits:
      'Direct Benefit Transfer (DBT) financial assistance paid in installments into Aadhaar-seeded bank accounts. Verify current installment schedule and rules on the official portal.',
    requiredDocuments: [
      'Aadhaar Card (for e-KYC)',
      'Landholding / Revenue Records (Khatauni / RoR)',
      'Bank Account seeded with Aadhaar',
    ],
    applicationProcess:
      'Register online via the PM-KISAN Farmer Corner or visit your nearest Common Service Centre (CSC) / State Nodal Officer for verification.',
    officialUrl: 'https://pmkisan.gov.in/',
    officialPortalLabel: 'pmkisan.gov.in',
    keywords: ['farmer', 'kisan', 'agriculture', 'farming', 'dbt', 'land', 'किसान', 'खेती'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-nsp',
    name: 'National Scholarship Portal (NSP) — Central & State Schemes',
    nameHi: 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP)',
    category: 'Scholarship',
    ministry: 'Ministry of Electronics & IT / Respective Central & State Ministries',
    purpose: 'One-stop portal for pre-matric, post-matric, and merit-cum-means scholarships across multiple ministries.',
    eligibilitySummary:
      'Eligibility varies by specific scheme (e.g., SC/ST/OBC/Minority/EWS/Disability/Merit criteria, family income ceilings, and institutional enrollment). Check scheme-specific guidelines on NSP.',
    benefits:
      'Tuition fee reimbursement and/or maintenance allowance credited via DBT as per the specific scholarship scheme terms.',
    requiredDocuments: [
      'One Time Registration (OTR) & Aadhaar / EID',
      'Institution Verification & Bonafide Certificate',
      'Previous Academic Marksheet',
      'Income & Category Certificate (where applicable)',
      'Bank Passbook',
    ],
    applicationProcess:
      'Complete One Time Registration (OTR) on scholarships.gov.in, select eligible scheme, upload required documents, and obtain school/college verification before the notified window closes.',
    officialUrl: 'https://scholarships.gov.in/',
    officialPortalLabel: 'scholarships.gov.in',
    keywords: ['scholarship', 'student', 'college', 'school', 'pre-matric', 'post-matric', 'छात्रवृत्ति'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-diksha-nep',
    name: 'PM SHRI & Samagra Shiksha / DIKSHA Learning Ecosystem',
    nameHi: 'समग्र शिक्षा / दीक्षा डिजिटल शिक्षा मंच',
    category: 'Education',
    ministry: 'Ministry of Education, Govt. of India',
    purpose: 'Public digital infrastructure and school education support providing curriculum-aligned learning resources in multiple Indian languages.',
    eligibilitySummary:
      'Open to school students, teachers, and parents across India for DIKSHA digital resources; school infrastructure benefits apply to government/aided schools selected under Samagra Shiksha / PM SHRI norms.',
    benefits:
      'Free multilingual textbooks, QR-coded interactive lessons, teacher training modules, and foundational literacy support.',
    requiredDocuments: [
      'No mandatory documents for open DIKSHA learning access',
      'School enrollment ID for institution-level programs',
    ],
    applicationProcess:
      'Access open learning materials directly on diksha.gov.in or coordinate with the school principal / District Education Officer for institutional schemes.',
    officialUrl: 'https://diksha.gov.in/',
    officialPortalLabel: 'diksha.gov.in',
    keywords: ['education', 'school', 'books', 'teacher', 'learning', 'शिक्षा', 'स्कूल'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-pmjay',
    name: 'Ayushman Bharat — Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)',
    nameHi: 'आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना',
    category: 'Health',
    ministry: 'National Health Authority (NHA), Ministry of Health & Family Welfare',
    purpose: 'Cashless secondary and tertiary hospitalization coverage for eligible economically vulnerable families.',
    eligibilitySummary:
      'Determined by SECC database criteria, state-specific extensions, and recent senior-citizen coverage notifications issued by NHA / State Health Agencies. Check eligibility directly on the official beneficiary portal.',
    benefits:
      'Cashless treatment at empanelled public and private hospitals across India up to the applicable family/beneficiary cover defined by NHA.',
    requiredDocuments: [
      'Aadhaar Card',
      'Ration Card / Family ID (for family verification)',
      'Ayushman Card generated via NHA Beneficiary Portal',
    ],
    applicationProcess:
      'Verify eligibility on beneficiary.nha.gov.in or at an empanelled hospital / Ayushman Mitra kiosk / CSC to complete e-KYC and download your Ayushman Card.',
    officialUrl: 'https://pmjay.gov.in/',
    officialPortalLabel: 'pmjay.gov.in',
    keywords: ['health', 'hospital', 'medical', 'ayushman', 'treatment', 'insurance', 'स्वास्थ्य', 'अस्पताल'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-pmay-urban',
    name: 'Pradhan Mantri Awas Yojana — Urban (PMAY-U) & Gramin (PMAY-G)',
    nameHi: 'प्रधानमंत्री आवास योजना (शहरी एवं ग्रामीण)',
    category: 'Housing',
    ministry: 'Ministry of Housing & Urban Affairs / Ministry of Rural Development',
    purpose: 'Supports pucca housing access for eligible Economically Weaker Sections (EWS), Low Income Groups (LIG), and rural houseless households.',
    eligibilitySummary:
      'Applicant household must meet official PMAY-U or PMAY-G income, non-ownership of a pucca house, and municipal/gram sabha verification requirements.',
    benefits:
      'Housing financial assistance or interest subsidy depending on the active PMAY vertical and state implementation norms.',
    requiredDocuments: [
      'Aadhaar Card & Identity Proof',
      'Income Certificate / SECC inclusion (for Rural)',
      'Bank Account Details',
      'Self-declaration / Affidavit of no pucca house',
    ],
    applicationProcess:
      'Apply through official PMAY portals, Urban Local Body (ULB) / Municipal office, or Gram Panchayat / CSC depending on urban or rural residence.',
    officialUrl: 'https://pmaymis.gov.in/',
    officialPortalLabel: 'pmaymis.gov.in',
    keywords: ['housing', 'home', 'awas', 'house', 'shelter', 'आवास', 'घर'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-ncs-eshram',
    name: 'National Career Service (NCS) & e-Shram Portal',
    nameHi: 'राष्ट्रीय करियर सेवा एवं ई-श्रम पोर्टल',
    category: 'Employment',
    ministry: 'Ministry of Labour & Employment, Govt. of India',
    purpose: 'Connects jobseekers with verified employers, skill counseling, and creates a national database for unorganised workers.',
    eligibilitySummary:
      'NCS is open to jobseekers and employers; e-Shram is for unorganised workers meeting statutory age and non-EPFO/ESIC criteria as specified on eshram.gov.in.',
    benefits:
      'Free job matching, career counseling, skill training referrals (NCS), and Universal Account Number (UAN) for unorganised worker welfare mapping (e-Shram).',
    requiredDocuments: [
      'Aadhaar Card',
      'Active Mobile Number linked to Aadhaar',
      'Bank Account Details',
      'Educational / Skill Certificates (for NCS)',
    ],
    applicationProcess:
      'Self-register free of cost on ncs.gov.in (jobseekers) or eshram.gov.in / nearest CSC (unorganised workers).',
    officialUrl: 'https://www.ncs.gov.in/',
    officialPortalLabel: 'ncs.gov.in',
    keywords: ['job', 'employment', 'work', 'skill', 'worker', 'labour', 'eshram', 'रोजगार', 'नौकरी'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-wcd-mission-shakti',
    name: 'Mission Shakti & Beti Bachao Beti Padhao / Matru Vandana',
    nameHi: 'मिशन शक्ति / प्रधानमंत्री मातृ वंदना योजना',
    category: 'Women & Child Welfare',
    ministry: 'Ministry of Women & Child Development (MWCD)',
    purpose: 'Umbrella initiatives for women safety, empowerment, maternal health support, and girl child education.',
    eligibilitySummary:
      'Component-specific eligibility (e.g., pregnant & lactating women for PMMVY; distressed women for One Stop Centres / 181 helpline). Check official MWCD guidelines.',
    benefits:
      'Maternity benefit installments (PMMVY), emergency shelter & legal/counseling aid via One Stop Centres (Sakhi), and helpline support.',
    requiredDocuments: [
      'Aadhaar Card',
      'MCP Card / Maternal Registration (for PMMVY)',
      'Bank / Post Office Account linked with Aadhaar',
    ],
    applicationProcess:
      'Apply through Anganwadi Centres, State WCD offices, or official MWCD / UMANG portals.',
    officialUrl: 'https://wcd.gov.in/',
    officialPortalLabel: 'wcd.gov.in',
    keywords: ['women', 'child', 'maternity', 'girl', 'anganwadi', 'sakhi', 'महिला', 'बाल'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-nsap-apy',
    name: 'National Social Assistance Programme (NSAP) & Atal Pension Yojana',
    nameHi: 'राष्ट्रीय सामाजिक सहायता कार्यक्रम (वृद्धावस्था/विधवा/दिव्यांग पेंशन)',
    category: 'Pension & Social Welfare',
    ministry: 'Ministry of Rural Development / PFRDA',
    purpose: 'Social security pensions for elderly persons, widows, and persons with disabilities below the poverty line (NSAP), plus contributory pension (APY).',
    eligibilitySummary:
      'NSAP applies to eligible BPL senior citizens, widows, and persons with severe/multiple disabilities per state norms; APY is open to eligible Indian citizens with a savings bank account.',
    benefits:
      'Monthly pension assistance under central/state NSAP components or defined pension under APY based on contribution age and chosen slab.',
    requiredDocuments: [
      'Aadhaar Card & Age Proof',
      'BPL / Income Certificate (for NSAP)',
      'Death Certificate of spouse (Widow Pension) or Disability Certificate (UDID)',
      'Bank / Post Office Passbook',
    ],
    applicationProcess:
      'For NSAP, apply via Municipal/Block Social Welfare Office, Gram Panchayat, or UMANG; for APY, apply via your bank branch or net-banking.',
    officialUrl: 'https://nsap.nic.in/',
    officialPortalLabel: 'nsap.nic.in',
    keywords: ['pension', 'senior', 'widow', 'disability', 'elderly', 'welfare', 'पेंशन', 'वृद्धावस्था'],
    isUnverifiedDemoSample: false,
  },
  {
    id: 'sch-demo-sample-local',
    name: 'Municipal Ward Citizen Skill & Digital Aid Grant (DEMO SAMPLE)',
    nameHi: 'नगर वार्ड डिजिटल सहायता अनुदान (डेमो उदाहरण)',
    category: 'Employment',
    ministry: 'JanSeva Voice Fictional Municipal Demo',
    purpose: 'Illustrative unverified sample entry showing how local municipal welfare schemes would appear once integrated.',
    eligibilitySummary:
      'UNVERIFIED DEMO SAMPLE — This is a fictional placeholder scheme for hackathon demonstration only and does not exist as a government entitlement.',
    benefits: 'Not applicable (Demo placeholder — no real monetary benefit or deadline).',
    requiredDocuments: ['Demo Placeholder Document List Only'],
    applicationProcess: 'Do not apply — illustrative demo record only.',
    officialUrl: 'https://pgportal.gov.in/',
    officialPortalLabel: 'Demo Placeholder (Links to CPGRAMS)',
    keywords: ['demo', 'sample', 'municipal', 'grant'],
    isUnverifiedDemoSample: true,
  },
];
