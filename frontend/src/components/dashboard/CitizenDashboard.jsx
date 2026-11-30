import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Mic,
  FilePlus2,
  SearchCheck,
  BookOpenCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import DemoBanner from '../common/DemoBanner';
import { evaluateComplaintEscalation } from '../../services/escalationEngine';

export default function CitizenDashboard({
  user,
  complaints,
  simulatedNowMs,
  thresholdDays,
  onNavigate,
  onInspectComplaint,
}) {
  const { t } = useTranslation();

  const evaluated = complaints.map((c) => ({
    complaint: c,
    eval: evaluateComplaintEscalation(c, simulatedNowMs, thresholdDays),
  }));

  const totalCount = evaluated.length;
  const resolvedCount = evaluated.filter((e) => e.complaint.status === 'Resolved').length;
  const overdueCount = evaluated.filter((e) => e.eval.isOverdue).length;
  const day5Count = evaluated.filter((e) => e.eval.isDay5Reminder).length;
  const draftCount = evaluated.filter((e) => e.complaint.status === 'Draft').length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 rounded-2xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-saffron-300 text-[11px] font-bold mb-2">
              {t('brand.name')} • {t('brand.tagline')}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t('dashboard.welcome', { name: user?.name || 'Citizen' })}
            </h1>
            <p className="text-sm text-slate-200 mt-1 max-w-2xl">{t('dashboard.subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('voice')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-500 hover:bg-saffron-600 text-white font-bold text-sm shadow-sm transition-colors"
            >
              <Mic className="w-4 h-4" />
              {t('dashboard.speakBtn')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 hover:bg-slate-100 font-bold text-sm shadow-sm transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              {t('dashboard.lodgeBtn')}
            </button>
          </div>
        </div>
      </div>

      <DemoBanner title={t('dashboard.mvpTitle')}>{t('dashboard.mvpBody')}</DemoBanner>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t('dashboard.totalRecords')}</span>
            <FileText className="w-4 h-4 text-navy-600" />
          </div>
          <div className="text-2xl font-black text-navy-900 mt-2">{totalCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {t('dashboard.localDraftsSub', { count: draftCount })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t('dashboard.resolved')}</span>
            <CheckCircle2 className="w-4 h-4 text-indiagreen-600" />
          </div>
          <div className="text-2xl font-black text-indiagreen-700 mt-2">{resolvedCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">{t('dashboard.resolvedSub')}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t('dashboard.day5Reminders')}</span>
            <Clock className="w-4 h-4 text-saffron-600" />
          </div>
          <div className="text-2xl font-black text-saffron-600 mt-2">{day5Count}</div>
          <div className="text-[11px] text-slate-500 mt-1">{t('dashboard.day5Sub')}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>{t('dashboard.overdue')}</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">{overdueCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">{t('dashboard.overdueSub')}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { id: 'voice', title: t('nav.voice'), desc: t('auth.feature1Desc'), icon: Mic, accent: 'text-saffron-600 bg-saffron-50' },
          { id: 'track', title: t('nav.track'), desc: t('auth.feature2Desc'), icon: SearchCheck, accent: 'text-navy-700 bg-navy-50' },
          { id: 'schemes', title: t('nav.schemes'), desc: t('auth.feature3Desc'), icon: BookOpenCheck, accent: 'text-indiagreen-700 bg-indiagreen-50' },
          { id: 'police', title: t('nav.police'), desc: t('police.subtitle'), icon: ShieldAlert, accent: 'text-rose-700 bg-rose-50' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="text-left bg-white hover:border-navy-400 rounded-2xl border border-slate-200 p-4 shadow-xs transition-all group"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.accent} mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-navy-900 flex items-center justify-between">
                {card.title}
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{card.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-base text-navy-900">{t('dashboard.recentTitle')}</h2>
            <p className="text-xs text-slate-500">{t('dashboard.recentSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('track')}
            className="text-xs font-bold text-navy-700 hover:text-navy-900"
          >
            {t('dashboard.viewAll')} &rarr;
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {evaluated.slice(0, 5).map(({ complaint, eval: ev }) => (
            <div
              key={complaint.reference_id}
              className="px-5 py-3.5 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-700 bg-navy-50 px-2 py-0.5 rounded border border-navy-200">
                    {complaint.reference_id}
                  </span>
                  <StatusBadge status={ev.effectiveStatus} />
                  {complaint.isDemoData ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      DEMO DATA
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Draft / Saved in JanSeva Voice
                    </span>
                  )}
                </div>
                <div className="font-bold text-sm text-slate-900 mt-1 truncate">{complaint.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {complaint.department || complaint.category} • {complaint.location}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onInspectComplaint(complaint.reference_id)}
                className="self-start sm:self-center shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold bg-navy-50 hover:bg-navy-100 text-navy-800 border border-navy-200"
              >
                {t('dashboard.inspect')}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
