import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  AlertCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  SUPPORTED_VOICE_LANGUAGES,
  getSpeechSupport,
  mapSpeechError,
  speakText,
  stopSpeaking,
} from '../../services/speechService';
import { processAssistantQuery, getAiProviderStatus } from '../../services/aiService';

export default function VoiceAssistantView({
  user,
  complaints,
  onPrefillComplaint,
  onOpenTracker,
  onOpenSchemes,
  onOpenPolice,
}) {
  const { t } = useTranslation();
  const [voiceLang, setVoiceLang] = useState(user?.preferredLanguage === 'hi' ? 'hi-IN' : 'en-IN');
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [micError, setMicError] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [pendingComplaintDraft, setPendingComplaintDraft] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text:
        user?.preferredLanguage === 'hi'
          ? 'नमस्ते! मैं JanSeva Voice सहायक हूँ। आप अपनी नागरिक समस्या बोलकर शिकायत ड्राफ्ट कर सकते हैं, सरकारी योजनाओं की जानकारी पा सकते हैं, या शिकायत आईडी ट्रैक कर सकते हैं।'
          : 'Namaste! I am the JanSeva Voice Assistant. Speak or type in English or Hindi to draft a grievance, discover government schemes, or check complaint tracking & escalation rules.',
      suggestedAction: null,
    },
  ]);

  const recognitionRef = useRef(null);
  const support = getSpeechSupport();
  const aiStatus = getAiProviderStatus();

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  const handleStartStopMic = () => {
    setMicError('');
    if (!support.recognitionSupported) {
      setMicError(
        'Browser SpeechRecognition is not supported in this browser. Please type or edit your query in the text box below.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setIsSpeaking(false);

    const Recognition = support.RecognitionCtor;
    const recognition = new Recognition();
    recognition.lang = voiceLang;
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript + ' ';
      }
      setInputText(combined.trim());
    };

    recognition.onerror = (event) => {
      setMicError(mapSpeechError(event.error));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setMicError('Unable to start microphone. Please verify browser microphone permissions.');
      setIsListening(false);
    }
  };

  const handleSubmitQuery = async (e) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    const shortLang = voiceLang.startsWith('hi') ? 'hi' : 'en';

    // Multi-turn slot filling for missing location inside local component state
    if (pendingComplaintDraft) {
      const lower = trimmed.toLowerCase();
      if (lower === 'cancel' || lower === 'skip' || lower === 'रद्द करें') {
        setPendingComplaintDraft(null);
      } else {
        const completedDraft = {
          ...pendingComplaintDraft,
          location: trimmed,
        };
        setPendingComplaintDraft(null);
        const replyText =
          shortLang === 'hi'
            ? `धन्यवाद! स्थान "${trimmed}" जोड़ दिया गया है। अब आप शिकायत फॉर्म में समीक्षा और संपादन कर सकते हैं।`
            : `Thank you! Location "${trimmed}" has been added to your "${completedDraft.department}" draft. You can now review and edit it in the complaint form.`;
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: 'assistant',
            text: replyText,
            suggestedAction: {
              type: 'PREFILL_COMPLAINT',
              label: shortLang === 'hi' ? 'शिकायत फॉर्म में भरें' : 'Review & Edit in Complaint Form',
              payload: completedDraft,
            },
          },
        ]);
        if (autoSpeak && support.synthesisSupported) {
          setIsSpeaking(true);
          speakText(replyText, voiceLang, () => setIsSpeaking(false));
        }
        return;
      }
    }

    setIsThinking(true);
    const result = await processAssistantQuery(trimmed, shortLang, complaints);

    if (result.intent === 'draft_complaint' && result.missingLocation && result.draftData) {
      setPendingComplaintDraft(result.draftData);
    } else {
      setPendingComplaintDraft(null);
    }

    const assistantMsg = {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: result.reply,
      suggestedAction: result.missingLocation ? null : result.suggestedAction || null,
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setIsThinking(false);

    if (autoSpeak && support.synthesisSupported) {
      setIsSpeaking(true);
      speakText(result.reply, voiceLang, () => setIsSpeaking(false));
    }
  };

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.type === 'PREFILL_COMPLAINT') onPrefillComplaint(action.payload);
    if (action.type === 'OPEN_TRACKER') onOpenTracker(action.payload || null);
    if (action.type === 'OPEN_SCHEMES') onOpenSchemes(action.payload || '');
    if (action.type === 'OPEN_POLICE') onOpenPolice();
  };

  const samplePrompts =
    voiceLang === 'hi-IN'
      ? [
          'वार्ड 4 में पिछले 3 दिनों से पानी का पाइप लीक हो रहा है',
          'किसान या छात्रवृत्ति के लिए सरकारी योजनाएं बताएं',
          'JSV-DEMO-1003 की स्थिति बताएं',
        ]
      : [
          'Water pipeline is leaking near Ward 4 market for 3 days',
          'Show government schemes for scholarship or farmer support',
          'Check status of JSV-DEMO-1003 and 10-day escalation',
        ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-navy-900">{t('voice.title')}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{t('voice.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select voice language"
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-navy-900"
          >
            {SUPPORTED_VOICE_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel} — {l.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
              autoSpeak
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {autoSpeak ? t('voice.voiceOn') : t('voice.muted')}
          </button>
        </div>
      </div>

      {/* Compatibility & Honesty Banner */}
      <div className="rounded-xl border border-navy-200 bg-navy-50 px-4 py-3 text-xs text-navy-900 flex flex-wrap items-center justify-between gap-2">
        <div>
          <strong>Speech Engine Status:</strong>{' '}
          {support.recognitionSupported
            ? 'SpeechRecognition available in this browser (EN & HI).'
            : 'SpeechRecognition unsupported in this browser — text input fallback active.'}{' '}
          | <strong>TTS:</strong> {support.synthesisSupported ? 'Available' : 'Unavailable'} |{' '}
          <strong>AI Router:</strong> {aiStatus.provider}
        </div>
        <span className="text-[11px] text-slate-600">{t('voice.regionalNote')}</span>
      </div>

      {micError && (
        <div role="alert" className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{micError}</span>
        </div>
      )}

      {/* Prominent Microphone Stage */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col items-center text-center">
        <button
          type="button"
          onClick={handleStartStopMic}
          aria-label={isListening ? 'Stop microphone listening' : 'Start microphone listening'}
          className={`w-24 h-24 rounded-full flex items-center justify-center text-white shadow-lg transition-transform ${
            isListening
              ? 'bg-red-600 hover:bg-red-700 scale-105 ring-8 ring-red-100'
              : 'bg-gradient-to-br from-navy-800 to-navy-950 hover:scale-105 ring-8 ring-navy-50'
          }`}
        >
          {isListening ? <MicOff className="w-9 h-9" /> : <Mic className="w-9 h-9 text-saffron-400" />}
        </button>

        <div aria-live="polite" className="mt-4 font-extrabold text-base text-navy-900">
          {isListening ? t('voice.listening') : t('voice.micPrompt')}
        </div>

        {isSpeaking && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setIsSpeaking(false);
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-100 text-saffron-800 text-xs font-bold"
          >
            <VolumeX className="w-3.5 h-3.5" />
            {t('voice.stopPlayback')}
          </button>
        )}

        {/* Quick Sample Prompts */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {samplePrompts.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setInputText(p)}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-navy-50 text-xs font-medium text-slate-700 hover:text-navy-900 border border-slate-200"
            >
              “{p}”
            </button>
          ))}
        </div>
      </div>

      {/* Editable Transcript & Submission Box */}
      <form onSubmit={handleSubmitQuery} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
          <span>
            {pendingComplaintDraft ? t('voice.slotLabel') : t('voice.editLabel')}
          </span>
          {inputText && (
            <button
              type="button"
              onClick={() => setInputText('')}
              className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-700"
            >
              <RotateCcw className="w-3 h-3" />
              {t('voice.clear')}
            </button>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              pendingComplaintDraft
                ? 'e.g. Ward 14, Near City Hospital...'
                : voiceLang === 'hi-IN'
                ? 'यहाँ बोलकर या टाइप करके अपना संदेश संपादित करें...'
                : 'Recognized speech appears here — edit or type your request before submitting...'
            }
            className="flex-1 p-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isThinking}
            className="shrink-0 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {t('voice.submit')}
          </button>
        </div>
      </form>

      {/* Conversation History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-saffron-600" />
          {t('voice.logTitle')}
        </div>

        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl p-4 text-sm ${
                msg.sender === 'user'
                  ? 'bg-navy-900 text-white ml-8 sm:ml-20'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 mr-4 sm:mr-16'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-70 mb-1">
                {msg.sender === 'user' ? 'Citizen' : 'JanSeva Assistant'}
              </div>
              <p className="leading-relaxed">{msg.text}</p>
              {msg.suggestedAction && (
                <button
                  type="button"
                  onClick={() => handleActionClick(msg.suggestedAction)}
                  className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
                >
                  {msg.suggestedAction.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {isThinking && (
            <div className="text-xs text-slate-500 italic">Processing your request...</div>
          )}
        </div>
      </div>
    </div>
  );
}
