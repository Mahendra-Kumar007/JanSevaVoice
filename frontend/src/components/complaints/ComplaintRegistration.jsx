import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Mic,
  MicOff,
  FilePlus2,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  Edit3,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { DEPARTMENTS, OFFICIAL_GRIEVANCE_PORTALS } from '../../data/portalsData';
import { getSpeechSupport, mapSpeechError } from '../../services/speechService';

const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const POLICE_TRIGGER_WORDS = ['police', 'fir', 'theft', 'stolen', 'bribe', 'threat', 'assault', 'extortion', 'चोरी', 'धमकी', 'रिश्वत'];

export default function ComplaintRegistration({
  user,
  prefillDraft,
  onClearPrefill,
  onSaveComplaint,
  onOpenTracker,
  onOpenPoliceGuidance,
}) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    title: '',
    citizen_name: user?.name || '',
    department: DEPARTMENTS[0].id,
    location: user?.ward && user.ward !== 'Not specified' ? user.ward : '',
    preferredLanguage: user?.preferredLanguage || 'en',
    description: '',
  });
  const [attachments, setAttachments] = useState([]);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState({});
  const [isReviewing, setIsReviewing] = useState(false);
  const [savedRecord, setSavedRecord] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Voice drafting inside form
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef(null);
  const speechSupport = getSpeechSupport();

  useEffect(() => {
    if (prefillDraft) {
      setForm((prev) => ({
        ...prev,
        title: prefillDraft.title || prev.title,
        department: prefillDraft.department || prev.department,
        location: prefillDraft.location || prev.location,
        description: prefillDraft.description || prev.description,
        preferredLanguage: prefillDraft.preferredLanguage || prev.preferredLanguage,
      }));
      setSavedRecord(null);
      setIsReviewing(false);
      if (onClearPrefill) onClearPrefill();
    }
  }, [prefillDraft, onClearPrefill]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  const hasPoliceIndicator = POLICE_TRIGGER_WORDS.some((w) =>
    `${form.title} ${form.description}`.toLowerCase().includes(w)
  );

  const handleToggleVoiceDictation = () => {
    if (!speechSupport.recognitionSupported) {
      setVoiceStatus(
        'Browser speech recognition is unavailable here (supported best in Chrome/Edge). You can type or edit text directly.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const Recognition = speechSupport.RecognitionCtor;
    const recognition = new Recognition();
    recognition.lang = form.preferredLanguage === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceStatus(
        form.preferredLanguage === 'hi'
          ? 'सुन रहे हैं (हिन्दी)... कृपया अपनी समस्या बोलें।'
          : 'Listening (English)... Speak your grievance description.'
      );
    };

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setForm((prev) => ({
          ...prev,
          description: prev.description ? `${prev.description} ${transcript}` : transcript,
          title: prev.title || (transcript.length > 60 ? `${transcript.slice(0, 57)}...` : transcript),
        }));
        setVoiceStatus('Speech captured! Review and edit the text below before saving.');
      }
    };

    recognition.onerror = (event) => {
      setVoiceStatus(mapSpeechError(event.error));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleFileChange = (e) => {
    setFileError('');
    const files = Array.from(e.target.files || []);
    const valid = [];

    for (const file of files) {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setFileError(`Unsupported file type "${file.name}". Allowed: JPG, PNG, WEBP, PDF.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(`File "${file.name}" exceeds 2 MB limit.`);
        continue;
      }
      valid.push({
        name: file.name,
        size: file.size,
        type: file.type,
      });
    }

    if (valid.length > 0) {
      setAttachments((prev) => [...prev, ...valid].slice(0, 3));
    }
    e.target.value = '';
  };

  const validate = () => {
    const next = {};
    if (form.title.trim().length < 5) next.title = 'Complaint title must be at least 5 characters.';
    if (form.citizen_name.trim().length < 2) next.citizen_name = 'Citizen name must be at least 2 characters.';
    if (form.location.trim().length < 3) next.location = 'Please enter minimum ward, street, or landmark.';
    if (form.description.trim().length < 10) next.description = 'Description must be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleProceedToReview = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsReviewing(true);
  };

  const handleConfirmSave = async (simulateDemoIntake = false) => {
    setIsSubmitting(true);
    try {
      const created = await onSaveComplaint({
        ...form,
        title: form.title.trim(),
        citizen_name: form.citizen_name.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        attachments,
        simulateDemoIntake,
      });
      setSavedRecord(created);
      setIsReviewing(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!savedRecord?.reference_id) return;
    navigator.clipboard.writeText(savedRecord.reference_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartNew = () => {
    setForm({
      title: '',
      citizen_name: user?.name || '',
      department: DEPARTMENTS[0].id,
      location: user?.ward && user.ward !== 'Not specified' ? user.ward : '',
      preferredLanguage: user?.preferredLanguage || 'en',
      description: '',
    });
    setAttachments([]);
    setErrors({});
    setSavedRecord(null);
    setIsReviewing(false);
    setVoiceStatus('');
  };

  if (savedRecord) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl border-2 border-indiagreen-500/40 p-6 sm:p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-indiagreen-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-navy-900">
                  {savedRecord.demoSimulatedSubmission
                    ? 'Saved with Demo Simulated Submission'
                    : 'Saved as Local Draft in JanSeva Voice'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-saffron-100 text-saffron-800 border border-saffron-200">
                  {savedRecord.submissionSourceLabel}
                </span>
              </div>

              <p className="text-sm text-slate-600 mt-1.5">
                {savedRecord.demoSimulatedSubmission
                  ? 'This record was saved locally for demo escalation/officer workflow testing. It has NOT been officially submitted to any real government portal.'
                  : 'Your grievance has been saved locally in JanSeva Voice. It is NOT officially submitted to a government portal; official timers remain inactive until verified submission.'}
              </p>

              <div className="mt-5 p-4 rounded-xl bg-navy-50 border border-navy-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Unique JanSeva Reference ID
                  </div>
                  <div className="text-2xl font-black font-mono text-navy-900 select-all">
                    {savedRecord.reference_id}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-navy-200 text-navy-800 font-bold text-xs hover:bg-navy-100"
                >
                  {copied ? <Check className="w-4 h-4 text-indiagreen-600" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy Reference ID'}
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenTracker(savedRecord.reference_id)}
                  className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-bold"
                >
                  Track & Inspect Record
                </button>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold"
                >
                  Draft Another Grievance
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Official Portal Links */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="font-extrabold text-navy-900 text-base">
            {t('register.officialPortalsTitle')}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Because JanSeva Voice MVP is not integrated with live government APIs, use the verified portals below to file an official grievance:
          </p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {OFFICIAL_GRIEVANCE_PORTALS.map((portal) => (
              <a
                key={portal.url}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-xl border border-slate-200 hover:border-navy-400 hover:bg-navy-50/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="font-bold text-xs text-navy-900 flex items-center justify-between gap-2">
                    <span>{portal.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-navy-600" />
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">{portal.scope}</p>
                </div>
                <span className="text-[11px] font-semibold text-navy-700 mt-2">{portal.url}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
          <FilePlus2 className="w-6 h-6 text-saffron-600" />
          {t('register.title')}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{t('register.subtitle')}</p>
      </div>

      {hasPoliceIndicator && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-rose-900">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong>Possible Police / Criminal Indicator Detected:</strong> JanSeva Voice never automatically files a police complaint or FIR. If your issue involves a threat, theft, corruption, or assault, review our neutral Police Guidance.
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPoliceGuidance}
            className="shrink-0 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
          >
            Open Police Guidance
          </button>
        </div>
      )}

      {isReviewing ? (
        <div className="bg-white rounded-2xl border border-navy-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-lg font-extrabold text-navy-900">{t('register.reviewTitle')}</h2>
            <button
              type="button"
              onClick={() => setIsReviewing(false)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-700 hover:underline"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {t('register.editFields')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-xs font-bold text-slate-500 block">Complaint Title</span>
              <span className="font-bold text-slate-900">{form.title}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 block">Department / Category</span>
              <span className="font-bold text-navy-800">{form.department}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 block">Citizen Name</span>
              <span className="font-semibold text-slate-800">{form.citizen_name}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 block">Location (Minimal)</span>
              <span className="font-semibold text-slate-800">{form.location}</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 block">Preferred Language</span>
              <span className="font-semibold text-slate-800">
                {form.preferredLanguage === 'hi' ? 'Hindi (हिन्दी)' : 'English'}
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-500 block">Supporting Files</span>
              <span className="font-semibold text-slate-800">
                {attachments.length > 0 ? attachments.map((a) => a.name).join(', ') : 'None attached'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs font-bold text-slate-500 block">Description</span>
              <p className="text-slate-800 whitespace-pre-wrap mt-1">{form.description}</p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900">
            <strong>Important:</strong> Saving locally creates a <em>"Draft / Saved in JanSeva Voice"</em> record and does{' '}
            <strong>not</strong> transmit to any official government portal. Official SLA timers start only upon verified official submission.
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleConfirmSave(false)}
              className="flex-1 py-3 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {t('register.saveDraftBtn')}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleConfirmSave(true)}
              className="py-3 px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs sm:text-sm disabled:opacity-60"
              title="Simulates submission inside JanSeva Demo so you can test the 10-day escalation clock immediately"
            >
              {t('register.simulateIntakeBtn')}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleProceedToReview} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
          {/* Voice Dictation Bar */}
          <div className="rounded-xl bg-navy-50 border border-navy-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-navy-900">{t('register.dictateTitle')}</div>
              <div className="text-xs text-slate-600 mt-0.5">
                {voiceStatus ||
                  `Speak in ${form.preferredLanguage === 'hi' ? 'Hindi' : 'English'} to populate the grievance description, then edit freely.`}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleVoiceDictation}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                isListening
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-navy-900 hover:bg-navy-800 text-white'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? t('register.stopBtn') : t('register.dictateBtn')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="c-title" className="block text-xs font-bold text-slate-700 mb-1">
                Complaint Title / Subject <span className="text-red-500">*</span>
              </label>
              <input
                id="c-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Broken water pipeline near Ward 8 intersection"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
              />
              {errors.title && <p className="text-xs text-red-600 font-semibold mt-1">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="c-name" className="block text-xs font-bold text-slate-700 mb-1">
                Citizen Name <span className="text-red-500">*</span>
              </label>
              <input
                id="c-name"
                type="text"
                value={form.citizen_name}
                onChange={(e) => setForm({ ...form, citizen_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
              />
              {errors.citizen_name && <p className="text-xs text-red-600 font-semibold mt-1">{errors.citizen_name}</p>}
            </div>

            <div>
              <label htmlFor="c-dept" className="block text-xs font-bold text-slate-700 mb-1">
                Department / Category <span className="text-red-500">*</span>
              </label>
              <select
                id="c-dept"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-200"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="c-loc" className="block text-xs font-bold text-slate-700 mb-1">
                Location (Minimum Necessary: Ward / Street / Landmark) <span className="text-red-500">*</span>
              </label>
              <input
                id="c-loc"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Ward 14, Near Bus Stand"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
              />
              {errors.location && <p className="text-xs text-red-600 font-semibold mt-1">{errors.location}</p>}
            </div>

            <div>
              <label htmlFor="c-lang" className="block text-xs font-bold text-slate-700 mb-1">
                Preferred Language
              </label>
              <select
                id="c-lang"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-200"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="c-desc" className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="c-desc"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the issue clearly without sharing sensitive personal IDs (e.g. Aadhaar/PAN)."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
              />
              {errors.description && <p className="text-xs text-red-600 font-semibold mt-1">{errors.description}</p>}
            </div>

            {/* Supporting Document Upload UI */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Supporting Document Upload (Optional • Max 2 MB • JPG, PNG, WEBP, PDF)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 hover:border-navy-500 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-600">
                <Upload className="w-4 h-4 text-navy-600" />
                <span>Select supporting image or PDF (metadata stored locally for MVP)</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {fileError && (
                <p className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {fileError}
                </p>
              )}
              {attachments.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {attachments.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700"
                    >
                      <span>
                        {file.name} ({Math.round(file.size / 1024)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-slate-400 hover:text-red-600"
                        aria-label={`Remove ${file.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm shadow-sm"
            >
              {t('register.reviewBtn')} &rarr;
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
