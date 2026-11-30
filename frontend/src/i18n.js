import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import hi from './locales/hi.json';

function getInitialLanguage() {
  try {
    const rawUser = localStorage.getItem('janseva_voice_user_v2');
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.preferredLanguage === 'hi' || parsed?.preferredLanguage === 'en') {
        return parsed.preferredLanguage;
      }
    }
    const saved = localStorage.getItem('janseva_voice_lang_v2');
    if (saved === 'hi' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
