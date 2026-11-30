import { SCHEMES_DATA } from '../data/schemesData.js';
import { DEPARTMENTS } from '../data/portalsData.js';

/**
 * Modular AI Provider Service.
 * - Uses VITE_AI_PROXY_URL only if configured by deployer (zero secret keys in frontend code).
 * - Falls back cleanly to deterministic bilingual civic assistant routing for offline/demo reliability.
 */

const AI_PROXY_URL = import.meta.env?.VITE_AI_PROXY_URL || '';
const AI_PROVIDER = import.meta.env?.VITE_AI_PROVIDER || 'local-fallback';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

const GREETING_KEYWORDS = [
  'hello', 'hi', 'hey', 'hola', 'namaste', 'namaskar', 'good morning', 'good afternoon',
  'good evening', 'thanks', 'thank you', 'help', 'नमस्ते', 'नमस्कार', 'हैलो', 'मदद', 'सहायता',
];

const POLICE_RISK_KEYWORDS = [
  'police', 'fir', 'thana', 'theft', 'stolen', 'robbery', 'assault', 'attack', 'threat', 'threaten',
  'bribe', 'corruption', 'extortion', 'harass', 'harassment', 'fraud', 'scam', 'cybercrime', 'violence',
  'chori', 'rishwat', 'dhamki', 'marpeet', 'gunda',
  'चोरी', 'धमकी', 'रिश्वत', 'मारपीट', 'पुलिस', 'एफआईआर', 'धोखाधड़ी',
];

const SCHEME_KEYWORDS = [
  'scheme', 'schemes', 'yojana', 'scholarship', 'chhatravritti', 'kisan', 'pension', 'ayushman',
  'housing', 'awas', 'awaas', 'job', 'jobs', 'naukri', 'rozgar', 'eshram', 'health', 'loan',
  'subsidy', 'benefit', 'welfare',
  'योजना', 'छात्रवृत्ति', 'पेंशन', 'किसान', 'आवास', 'आयुष्मान', 'रोजगार',
];

const TRACKING_KEYWORDS = [
  'track', 'status', 'escalation', 'escalate', 'overdue', '10 day', '10-day', 'deadline',
  'officer', 'shikayat', 'sthiti', 'adhikari',
  'स्थिति', 'ट्रैक', 'शिकायत नंबर', 'अधिकारी',
];

const DEPARTMENT_MATCHERS = [
  {
    dept: 'Water Supply',
    words: [
      'water', 'pipe', 'pipeline', 'leak', 'leaking', 'tanker', 'dirty water',
      'paani', 'pani', 'nal', 'पानी', 'जल', 'पाइप',
    ],
  },
  {
    dept: 'Roads & Infrastructure',
    words: [
      'road', 'pothole', 'potholes', 'footpath', 'highway', 'culvert', 'paving',
      'sadak', 'gaddha', 'gadda', 'सड़क', 'गड्ढा',
    ],
  },
  {
    dept: 'Sanitation & Garbage',
    words: [
      'garbage', 'trash', 'waste', 'dustbin', 'sanitation', 'filth',
      'kachra', 'safai', 'gandagi', 'kooda', 'कचरा', 'सफाई', 'गंदगी',
    ],
  },
  {
    dept: 'Drainage & Sewage',
    words: [
      'drain', 'drains', 'drainage', 'sewer', 'sewage', 'gutter', 'waterlogging',
      'nala', 'naala', 'naali', 'नाला', 'सीवर', 'जलभराव',
    ],
  },
  {
    dept: 'Streetlights & Electricity',
    words: [
      'streetlight', 'streetlights', 'lamp', 'electric', 'electricity', 'wire', 'pole', 'power cut',
      'bijli', 'batti', 'khamba', 'बिजली', 'लाइट', 'अंधेरा',
    ],
  },
  {
    dept: 'Public Health & Civic',
    words: [
      'clinic', 'hospital', 'phc', 'mosquito', 'dengue', 'dispensary', 'medicine',
      'aspatal', 'dawai', 'स्वास्थ्य', 'अस्पताल',
    ],
  },
  {
    dept: 'Education & Welfare',
    words: [
      'school', 'ration', 'anganwadi', 'teacher', 'classroom',
      'स्कूल', 'राशन',
    ],
  },
];

const COMPLAINT_SIGNAL_WORDS = [
  'complaint', 'problem', 'issue', 'broken', 'damaged', 'blocked', 'overflowing', 'overflow',
  'not working', 'irregular', 'unattended', 'pothole', 'leakage', 'outage',
  'shikayat', 'samasya', 'kharab', 'toota', 'band',
  'समस्या', 'शिकायत', 'खराब', 'बंद', 'टूटा',
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Pure keyword matching helper:
 * - Uses word-boundary matching for Latin script so "fir" does not match "first" and "light" does not match "flight".
 * - Uses substring matching for Devanagari script terms.
 */
export function matchesKeywordList(text, keywords) {
  if (!text || !Array.isArray(keywords)) return false;
  const normalized = String(text).trim();
  if (!normalized) return false;

  return keywords.some((kw) => {
    if (!kw) return false;
    if (DEVANAGARI_RE.test(kw)) {
      return normalized.includes(kw);
    }
    const pattern = new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i');
    return pattern.test(normalized);
  });
}

/**
 * Extracts an approximate ward/sector/landmark from free text when present.
 */
export function extractLocationFromText(text) {
  if (!text) return '';
  const patterns = [
    /\b(?:ward|sector|block|phase|zone)\s*[a-z0-9-]+\b/i,
    /\b(?:near|at|opposite|behind|in)\s+[a-z0-9][a-z0-9\s-]{2,35}?(?=[,.!?]|$|\b(?:for|since|has|is|are|was|because)\b)/i,
    /वार्ड\s*[0-9]+/u,
    /सेक्टर\s*[0-9]+/u,
  ];

  for (const re of patterns) {
    const match = text.match(re);
    if (match && match[0]) {
      return match[0].trim();
    }
  }
  return '';
}

export function getAiProviderStatus() {
  return {
    provider: AI_PROXY_URL ? AI_PROVIDER : 'local-civic-router',
    isExternalProxyConfigured: Boolean(AI_PROXY_URL),
  };
}

export async function processAssistantQuery(query, language = 'en', complaints = []) {
  const cleanQuery = (query || '').trim();
  const isHindi = language === 'hi' || DEVANAGARI_RE.test(cleanQuery);

  if (!cleanQuery) {
    return {
      intent: 'empty',
      reply: isHindi
        ? 'कृपया अपनी समस्या, योजना प्रश्न, या शिकायत आईडी बोलें या लिखें।'
        : 'Please speak or type your civic issue, scheme question, or complaint reference ID.',
      suggestedAction: null,
    };
  }

  // Optional external proxy integration (no API keys stored in browser)
  if (AI_PROXY_URL) {
    try {
      const res = await fetch(AI_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleanQuery, language: isHindi ? 'hi' : 'en' }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) {
          return { ...data, providerUsed: AI_PROVIDER };
        }
      }
    } catch {
      // Graceful fallback to deterministic local civic router
    }
  }

  // 1. Check Reference ID lookup
  const idMatch = cleanQuery.match(/\bJSV-[A-Z0-9-]+\b/i);
  if (idMatch) {
    const refId = idMatch[0].toUpperCase();
    const found = complaints.find((c) => c.reference_id?.toUpperCase() === refId);
    if (found) {
      return {
        intent: 'track_found',
        referenceId: found.reference_id,
        reply: isHindi
          ? `शिकायत ${found.reference_id} (${found.department || found.category}) की वर्तमान स्थिति "${found.status}" है। आप ट्रैकर में पूरा टाइमलाइन और अधिकारी विवरण देख सकते हैं।`
          : `Complaint ${found.reference_id} (${found.department || found.category}) is currently marked "${found.status}". You can open the Tracker to inspect its full timeline and officer accountability details.`,
        suggestedAction: {
          type: 'OPEN_TRACKER',
          label: isHindi ? 'शिकायत ट्रैक करें' : 'Open in Tracker',
          payload: found.reference_id,
        },
      };
    }
    return {
      intent: 'track_not_found',
      referenceId: refId,
      reply: isHindi
        ? `इस स्थानीय रिकॉर्ड में संदर्भ आईडी ${refId} नहीं मिली। कृपया आईडी जांचें या ट्रैकर पृष्ठ पर खोजें।`
        : `Reference ID ${refId} was not found in your local records. Please verify the ID or search in the Complaint Tracker.`,
      suggestedAction: {
        type: 'OPEN_TRACKER',
        label: isHindi ? 'ट्रैकर खोलें' : 'Go to Tracker',
        payload: refId,
      },
    };
  }

  // 2. Check police-related indicators (word-boundary safe; NEVER auto-file!)
  if (matchesKeywordList(cleanQuery, POLICE_RISK_KEYWORDS)) {
    return {
      intent: 'police_guidance',
      reply: isHindi
        ? 'आपके संदेश में संभावित आपराधिक, धमकी, चोरी, भ्रष्टाचार या पुलिस-संबंधित संकेत दिख रहे हैं। JanSeva Voice कभी भी अपने आप पुलिस शिकायत या FIR दर्ज नहीं करता। कृपया पुलिस मार्गदर्शन अनुभाग में जाकर तटस्थ जानकारी, ड्राफ्ट सहायता और आधिकारिक 112/पोर्टल लिंक देखें।'
        : 'Your message mentions facts that may involve a threat, theft, corruption, fraud, or police-related matter. JanSeva Voice never automatically files a police complaint or FIR. Open Police Guidance to review neutral information, draft assistance, and verified 112 / official links.',
      suggestedAction: {
        type: 'OPEN_POLICE',
        label: isHindi ? 'पुलिस मार्गदर्शन खोलें' : 'Open Police Guidance',
        payload: cleanQuery,
      },
    };
  }

  // 3. Check Government Scheme Discovery
  if (matchesKeywordList(cleanQuery, SCHEME_KEYWORDS)) {
    const tokens = cleanQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);
    const matchedSchemes = SCHEMES_DATA.filter((s) => {
      const hay = `${s.name} ${s.nameHi} ${s.category} ${s.purpose} ${s.keywords.join(' ')}`.toLowerCase();
      return tokens.some((tok) => hay.includes(tok));
    }).slice(0, 3);

    const names = matchedSchemes.map((s) => s.name).join('; ');
    return {
      intent: 'scheme_discovery',
      matchedSchemes,
      reply:
        matchedSchemes.length > 0
          ? isHindi
            ? `आपकी खोज से संबंधित संभावित सरकारी योजनाएं: ${names}। अंतिम पात्रता और लाभ केवल संबंधित सरकारी पोर्टल द्वारा तय किए जाते हैं।`
            : `Matching scheme information found: ${names}. Final eligibility, amounts, and deadlines are always determined by the official government authority.`
          : isHindi
            ? 'आप शिक्षा, छात्रवृत्ति, कृषि, स्वास्थ्य, आवास, रोजगार या पेंशन से जुड़ी सरकारी योजनाएं स्कीम डिस्कवरी में खोज सकते हैं।'
            : 'You can browse verified official links across Education, Scholarship, Agriculture, Health, Housing, Employment, and Pension in Scheme Discovery.',
      suggestedAction: {
        type: 'OPEN_SCHEMES',
        label: isHindi ? 'योजनाएं देखें' : 'View Matching Schemes',
        payload: cleanQuery,
      },
    };
  }

  // 4. Detect department or explicit complaint signal before checking pure tracking/unknown
  let detectedDepartment = null;
  for (const matcher of DEPARTMENT_MATCHERS) {
    if (matchesKeywordList(cleanQuery, matcher.words)) {
      detectedDepartment = matcher.dept;
      break;
    }
  }

  const hasComplaintSignal =
    Boolean(detectedDepartment) || matchesKeywordList(cleanQuery, COMPLAINT_SIGNAL_WORDS);

  // 5. Tracking / Escalation help (when not describing a concrete complaint problem)
  if (!detectedDepartment && matchesKeywordList(cleanQuery, TRACKING_KEYWORDS)) {
    return {
      intent: 'escalation_help',
      reply: isHindi
        ? 'JanSeva Voice में आधिकारिक टाइमर केवल सत्यापित सबमिशन के बाद शुरू होता है। डेमो मोड में 5वें दिन रिमाइंडर और 10-दिन की सीमा (या सत्यापित सेवा चार्टर अवधि) पार होने पर ओवरड्यू व एस्केलेशन ड्राफ्ट तैयार होता है।'
        : 'In JanSeva Voice, the official timer starts only after verified submission (not for local drafts). In demo mode, Day 5 triggers a progress reminder and crossing the 10-day fallback (or verified service SLA) prepares an Escalation Draft for your review.',
      suggestedAction: {
        type: 'OPEN_TRACKER',
        label: isHindi ? 'शिकायत स्थिति देखें' : 'Inspect Complaints & Escalation',
        payload: '',
      },
    };
  }

  // 6. Unknown / Greeting / Non-civic short input
  const isGreeting = matchesKeywordList(cleanQuery, GREETING_KEYWORDS);
  if (!hasComplaintSignal || (isGreeting && !detectedDepartment)) {
    return {
      intent: 'unknown',
      reply: isHindi
        ? 'नमस्ते! मैं आपकी मदद कर सकता हूँ: (1) सड़क, पानी, कचरा, बिजली या नाली की शिकायत ड्राफ्ट करने में, (2) सरकारी योजनाएं (किसान, छात्रवृत्ति, स्वास्थ्य, पेंशन) खोजने में, (3) JSV- संदर्भ आईडी ट्रैक करने में, या (4) पुलिस मार्गदर्शन देखने में। कृपया बताएं आप क्या करना चाहते हैं।'
        : 'I can help you: (1) draft a civic complaint (water, roads, garbage, drainage, streetlights), (2) discover government schemes (scholarships, kisan, health, pension), (3) track a JSV- reference ID, or (4) view neutral police guidance. Tell me what you need!',
      suggestedAction: null,
    };
  }

  // 7. Civic Grievance Drafting with location extraction
  const finalDept = detectedDepartment || 'Other';
  const deptMeta = DEPARTMENTS.find((d) => d.id === finalDept);
  const extractedLocation = extractLocationFromText(cleanQuery);
  const titleSuggestion =
    cleanQuery.length > 68 ? `${cleanQuery.slice(0, 65).trim()}...` : cleanQuery;

  const draftData = {
    title: titleSuggestion,
    department: finalDept,
    location: extractedLocation,
    description: cleanQuery,
    preferredLanguage: isHindi ? 'hi' : 'en',
  };

  return {
    intent: 'draft_complaint',
    missingLocation: !extractedLocation,
    draftData,
    reply: extractedLocation
      ? isHindi
        ? `मैंने "${deptMeta?.labelHi || finalDept}" श्रेणी और स्थान "${extractedLocation}" के लिए शिकायत ड्राफ्ट तैयार किया है।`
        : `I have prepared a grievance draft under "${finalDept}" for location "${extractedLocation}". You can review and edit it before saving.`
      : isHindi
        ? `मैंने "${deptMeta?.labelHi || finalDept}" श्रेणी के लिए शिकायत ड्राफ्ट शुरू किया है। यह समस्या कहाँ स्थित है? (वार्ड / लैंडमार्क)`
        : `I started a grievance draft under "${finalDept}". Where is the problem located? (ward / landmark)`,
    suggestedAction: {
      type: 'PREFILL_COMPLAINT',
      label: isHindi ? 'शिकायत फॉर्म में भरें' : 'Review & Edit in Complaint Form',
      payload: draftData,
    },
  };
}
