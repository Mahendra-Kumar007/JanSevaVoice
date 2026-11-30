import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Mic,
  FilePlus2,
  SearchCheck,
  BookOpenCheck,
  ShieldAlert,
  BarChart3,
  Globe2,
  UserCog,
  Bell,
  Scale,
  X,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, sectionKey: 'nav.sections.citizen' },
  { id: 'voice', labelKey: 'nav.voice', icon: Mic, sectionKey: 'nav.sections.citizen' },
  { id: 'register', labelKey: 'nav.register', icon: FilePlus2, sectionKey: 'nav.sections.citizen' },
  { id: 'track', labelKey: 'nav.track', icon: SearchCheck, sectionKey: 'nav.sections.citizen' },
  { id: 'schemes', labelKey: 'nav.schemes', icon: BookOpenCheck, sectionKey: 'nav.sections.citizen' },
  { id: 'police', labelKey: 'nav.police', icon: ShieldAlert, sectionKey: 'nav.sections.citizen' },
  { id: 'officer', labelKey: 'nav.officer', icon: UserCog, sectionKey: 'nav.sections.ops', officerBadge: true },
  { id: 'analytics', labelKey: 'nav.analytics', icon: BarChart3, sectionKey: 'nav.sections.ops' },
  { id: 'transparency', labelKey: 'nav.transparency', icon: Globe2, sectionKey: 'nav.sections.ops' },
  { id: 'notifications', labelKey: 'nav.notifications', icon: Bell, sectionKey: 'nav.sections.ops', hasUnread: true },
  { id: 'legal', labelKey: 'nav.legal', icon: Scale, sectionKey: 'nav.sections.platform' },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  user,
  unreadCount,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) {
  const { t } = useTranslation();
  const sections = ['nav.sections.citizen', 'nav.sections.ops', 'nav.sections.platform'];

  const navContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-200">
      <div className="h-1.5 tricolor-bar shrink-0" />
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-navy-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-500 via-navy-600 to-indiagreen-600 flex items-center justify-center text-white shadow-md">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-white tracking-tight text-base leading-tight">
              {t('brand.name')}
            </div>
            <div className="text-[11px] text-saffron-400 font-medium">
              {t('brand.tagline')}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="px-4 py-3 border-b border-navy-800/80 bg-navy-950/50">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">{t('nav.activeRole')}</span>
          <span
            className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
              user?.role === 'officer'
                ? 'bg-saffron-500/20 text-saffron-300 border border-saffron-500/40'
                : 'bg-indiagreen-500/20 text-indiagreen-100 border border-indiagreen-500/40'
            }`}
          >
            {user?.role === 'officer' ? t('nav.roleOfficer') : t('nav.roleCitizen')}
          </span>
        </div>
        <div className="mt-1 text-sm font-semibold text-white truncate">
          {user?.name || t('nav.roleCitizen')}
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
        {sections.map((sectionKey) => (
          <div key={sectionKey}>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {t(sectionKey)}
            </div>
            <div className="space-y-1">
              {NAV_ITEMS.filter((i) => i.sectionKey === sectionKey).map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-white text-navy-900 font-bold shadow-sm'
                        : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-navy-700' : 'text-slate-400'}`} />
                      <span className="truncate">{t(item.labelKey)}</span>
                    </span>
                    {item.hasUnread && unreadCount > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-saffron-500 text-white">
                        {unreadCount}
                      </span>
                    )}
                    {item.officerBadge && user?.role !== 'officer' && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-navy-800 text-slate-400">
                        Role
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-navy-800">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-navy-800 hover:text-white border border-navy-700 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          {t('nav.switchAccount')}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-68 shrink-0 border-r border-navy-800 h-screen sticky top-0">
        {navContent}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">{navContent}</aside>
        </div>
      )}
    </>
  );
}
