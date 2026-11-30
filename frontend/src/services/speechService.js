/**
 * Browser Web Speech API wrapper for JanSeva Voice.
 * Supports English (en-IN) and Hindi (hi-IN) only where browser permits.
 * Never claims unsupported regional languages as working.
 */

export const SUPPORTED_VOICE_LANGUAGES = [
  { code: 'en-IN', short: 'en', label: 'English (India)', nativeLabel: 'English' },
  { code: 'hi-IN', short: 'hi', label: 'Hindi (India)', nativeLabel: 'हिन्दी' },
];

export function getSpeechSupport() {
  if (typeof window === 'undefined') {
    return { recognitionSupported: false, synthesisSupported: false };
  }
  const RecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synthesisSupported = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  return {
    recognitionSupported: Boolean(RecognitionCtor),
    synthesisSupported,
    RecognitionCtor: RecognitionCtor || null,
  };
}

export function mapSpeechError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Please allow microphone access in your browser site settings, or type your message below.';
    case 'no-speech':
      return 'No speech was detected. Please speak clearly near your microphone or edit/type your message.';
    case 'audio-capture':
      return 'No working microphone device was found. You can use the text input box instead.';
    case 'network':
      return 'Browser speech recognition service could not reach the network. Please check connectivity or type your query.';
    case 'aborted':
      return 'Listening stopped.';
    default:
      return `Speech recognition encountered an issue (${errorCode || 'unknown'}). Text input remains fully available.`;
  }
}

export function speakText(text, langCode = 'en-IN', onEnd) {
  const { synthesisSupported } = getSpeechSupport();
  if (!synthesisSupported || !text) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    if (onEnd) onEnd();
    return false;
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
