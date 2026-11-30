import React from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, Bell, Globe, UserCheck, Clock, RotateCcw } from 'lucide-react';

export default function TopBar({
  user,
  onOpenMobileMenu,
  onToggleLanguage,
  onSwitchRole,
  onOpenProfile,
  onOpenNotifications,
  unreadCount,
  serverStatus,
  clockOffsetDays,
  onResetDemo,
}) {
  const { t, i18n } = useTranslation();
  const activeLang = user?.preferredLanguage || i18n.language || 'en';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-extrabold text-navy-900 text-sm truncate">{t('brand.name')}</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-saffron-50 text-saffron-700 border border-saffron-200">
              {t('brand.mvpBadge')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {clockOffsetDays > 0 && (
            <span
              title="Simulated demo clock offset is active"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-800 border border-purple-200"
            >
              <Clock className="w-3.5 h-3.5" />
              +{clockOffsetDays}d {t('topbar.simClock')}
            </span>
          )}

          <span
            title={
              serverStatus === 'healthy'
                ? 'Optional local FastAPI backend connected'
                : 'Running in standalone browser localStorage MVP mode'
            }
            className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              serverStatus === 'healthy'
                ? 'bg-indiagreen-50 text-indiagreen-800 border-indiagreen-500/30'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                serverStatus === 'healthy' ? 'bg-indiagreen-600' : 'bg-slate-400'
              }`}
            />
            {serverStatus === 'healthy' ? t('topbar.backendConnected') : t('topbar.localMvp')}
          </span>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch interface language"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700"
          >
            <Globe className="w-3.5 h-3.5 text-navy-600" />
            <span>{activeLang === 'hi' ? 'हिन्दी' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onSwitchRole}
            aria-label="Toggle demo role between Citizen and Officer"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              user?.role === 'officer'
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-navy-800 border-navy-200 hover:bg-navy-50'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {user?.role === 'officer' ? t('topbar.officerMode') : t('topbar.switchToOfficer')}
            </span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            title="Reset demo records & simulated clock"
            className="p-2 rounded-lg text-slate-500 hover:text-navy-700 hover:bg-slate-100"
            aria-label="Reset demo data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-lg text-slate-600 hover:text-navy-800 hover:bg-slate-100"
            aria-label="Open Notification Center"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-saffron-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile settings"
            className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <span className="w-6 h-6 rounded-full bg-navy-800 text-white flex items-center justify-center font-bold text-[11px]">
              {(user?.name || 'C')[0].toUpperCase()}
            </span>
            <span className="hidden md:inline max-w-[100px] truncate">{user?.name || 'Profile'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
