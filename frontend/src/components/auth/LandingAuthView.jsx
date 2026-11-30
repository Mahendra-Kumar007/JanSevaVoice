import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  Mic,
  SearchCheck,
  BookOpenCheck,
  UserCheck,
  ArrowRight,
  AlertTriangle,
  Globe2,
  Lock,
} from 'lucide-react';
import { DEFAULT_DEMO_OFFICER_USER } from '../../data/demoData';

export default function LandingAuthView({ onLogin, onOpenPublicTransparency }) {
  const { t, i18n } = useTranslation();
  const [mode, setMode] = useState('citizen');
  const [name, setName] = useState('');
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState(i18n.language === 'hi' ? 'hi' : 'en');
  const [ward, setWard] = useState('');
  const [error, setError] = useState('');

  const handleLanguageChange = (lang) => {
    setPreferredLanguage(lang);
    i18n.changeLanguage(lang);
    try {
      localStorage.setItem('janseva_voice_lang_v2', lang);
    } catch {
      // Ignore
    }
  };

  const handleCitizenSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError(t('auth.nameError'));
      return;
    }
    setError('');
    onLogin({
      id: `cit-${Date.now()}`,
      name: name.trim(),
      emailOrMobile: emailOrMobile.trim() || 'Not provided (Demo)',
      preferredLanguage,
      ward: ward.trim() || 'Not specified',
      role: 'citizen',
      isSimulatedAuth: true,
    });
  };

  const handleQuickDemoCitizen = () => {
    onLogin({
      id: 'cit-demo-asha',
      name: 'Asha Devi (Demo Citizen)',
      emailOrMobile: 'demo-citizen@example.invalid',
      preferredLanguage,
      ward: 'Demo Ward 4',
      role: 'citizen',
      isSimulatedAuth: true,
    });
  };

  const handleOfficerLogin = () => {
    onLogin({
      ...DEFAULT_DEMO_OFFICER_USER,
      preferredLanguage,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="h-1.5 tricolor-bar" />

      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-navy-900 flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-6 h-6 text-saffron-400" />
          </div>
          <div>
            <div className="text-lg font-black text-navy-900 tracking-tight">{t('brand.name')}</div>
            <div className="text-xs font-semibold text-saffron-700">{t('brand.tagline')}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleLanguageChange(preferredLanguage === 'hi' ? 'en' : 'hi')}
            className="px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-navy-900"
          >
            {preferredLanguage === 'hi' ? 'English' : 'हिन्दी'}
          </button>
          <button
            type="button"
            onClick={onOpenPublicTransparency}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-navy-800 bg-navy-50 hover:bg-navy-100 border border-navy-200"
          >
            <Globe2 className="w-4 h-4" />
            {t('auth.publicViewBtn')}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-50 border border-navy-200 text-navy-800 text-xs font-bold">
            <Lock className="w-3.5 h-3.5 text-saffron-600" />
            {t('auth.badge')}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-navy-950 tracking-tight leading-tight">
            {t('auth.heroTitle')}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            {t('auth.heroDesc')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <Mic className="w-5 h-5 text-saffron-600 mb-2" />
              <div className="font-bold text-sm text-navy-900">{t('auth.feature1Title')}</div>
              <div className="text-xs text-slate-600 mt-1">{t('auth.feature1Desc')}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <SearchCheck className="w-5 h-5 text-navy-700 mb-2" />
              <div className="font-bold text-sm text-navy-900">{t('auth.feature2Title')}</div>
              <div className="text-xs text-slate-600 mt-1">{t('auth.feature2Desc')}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <BookOpenCheck className="w-5 h-5 text-indiagreen-700 mb-2" />
              <div className="font-bold text-sm text-navy-900">{t('auth.feature3Title')}</div>
              <div className="text-xs text-slate-600 mt-1">{t('auth.feature3Desc')}</div>
            </div>
          </div>

          <div className="bg-saffron-50 border border-saffron-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-800">
            <AlertTriangle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">{t('auth.demoWarningTitle')}</strong> {t('auth.demoWarningBody')}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setMode('citizen')}
                className={`py-3.5 text-sm font-bold transition-colors ${
                  mode === 'citizen'
                    ? 'bg-white text-navy-900 border-b-2 border-navy-800'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('auth.tabCitizen')}
              </button>
              <button
                type="button"
                onClick={() => setMode('officer')}
                className={`py-3.5 text-sm font-bold transition-colors ${
                  mode === 'officer'
                    ? 'bg-white text-navy-900 border-b-2 border-saffron-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('auth.tabOfficer')}
              </button>
            </div>

            {mode === 'citizen' ? (
              <form onSubmit={handleCitizenSubmit} className="p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-navy-900">{t('auth.citizenTitle')}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{t('auth.citizenSubtitle')}</p>
                </div>

                {error && (
                  <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="auth-name" className="block text-xs font-bold text-slate-700 mb-1">
                    {t('auth.nameLabel')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('auth.namePlaceholder')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200 focus:border-navy-700"
                  />
                </div>

                <div>
                  <label htmlFor="auth-contact" className="block text-xs font-bold text-slate-700 mb-1">
                    {t('auth.contactLabel')}
                  </label>
                  <input
                    id="auth-contact"
                    type="text"
                    value={emailOrMobile}
                    onChange={(e) => setEmailOrMobile(e.target.value)}
                    placeholder={t('auth.contactPlaceholder')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200 focus:border-navy-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-lang" className="block text-xs font-bold text-slate-700 mb-1">
                      {t('auth.langLabel')}
                    </label>
                    <select
                      id="auth-lang"
                      value={preferredLanguage}
                      onChange={(e) => handleLanguageChange(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-200"
                    >
                      <option value="en">English</option>
                      <option value="hi">हिन्दी (Hindi)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="auth-ward" className="block text-xs font-bold text-slate-700 mb-1">
                      {t('auth.wardLabel')}
                    </label>
                    <input
                      id="auth-ward"
                      type="text"
                      value={ward}
                      onChange={(e) => setWard(e.target.value)}
                      placeholder={t('auth.wardPlaceholder')}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  {t('auth.enterCitizen')}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase">
                    {t('auth.orQuickDemo')}
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <button
                  type="button"
                  onClick={handleQuickDemoCitizen}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-900 font-bold text-xs sm:text-sm transition-colors"
                >
                  {t('auth.quickDemoBtn')}
                </button>
              </form>
            ) : (
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-saffron-100 text-saffron-700 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-navy-900">{t('auth.officerTitle')}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{t('auth.officerSubtitle')}</p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 text-xs space-y-1.5">
                  <div className="font-bold text-slate-900">{DEFAULT_DEMO_OFFICER_USER.name}</div>
                  <div className="text-slate-600">{DEFAULT_DEMO_OFFICER_USER.officerProfile.designation}</div>
                  <div className="text-slate-600">{DEFAULT_DEMO_OFFICER_USER.officerProfile.department}</div>
                  <div className="text-saffron-700 font-semibold pt-1">{t('auth.officerNote')}</div>
                </div>

                <div>
                  <label htmlFor="off-lang" className="block text-xs font-bold text-slate-700 mb-1">
                    {t('auth.langLabel')}
                  </label>
                  <select
                    id="off-lang"
                    value={preferredLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleOfficerLogin}
                  className="w-full py-3 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  {t('auth.enterOfficer')}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
