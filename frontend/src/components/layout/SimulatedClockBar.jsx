import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, FastForward, RotateCcw } from 'lucide-react';

export default function SimulatedClockBar({
  simulatedNowMs,
  clockOffsetDays,
  onAdvanceDays,
  onResetClock,
}) {
  const { t, i18n } = useTranslation();
  const formatted = new Date(simulatedNowMs).toLocaleDateString(
    i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
    {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }
  );

  return (
    <div className="bg-navy-950 text-slate-200 border-b border-navy-800 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Clock className="w-3.5 h-3.5 text-saffron-400 shrink-0" />
        <span className="font-semibold text-white">{t('clock.title')}</span>
        <span className="font-mono text-saffron-300">{formatted}</span>
        <span className="px-2 py-0.5 rounded bg-navy-800 text-slate-300 font-semibold">
          {clockOffsetDays === 0 ? t('clock.realTime') : t('clock.offsetDays', { count: clockOffsetDays })}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-slate-400 mr-1 hidden sm:inline">{t('clock.hint')}</span>
        <button
          type="button"
          onClick={() => onAdvanceDays(1)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-navy-800 hover:bg-navy-700 text-white font-semibold border border-navy-700"
        >
          <FastForward className="w-3 h-3" />
          {t('clock.plus1')}
        </button>
        <button
          type="button"
          onClick={() => onAdvanceDays(5)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-saffron-600/90 hover:bg-saffron-600 text-white font-semibold"
        >
          <FastForward className="w-3 h-3" />
          {t('clock.plus5')}
        </button>
        <button
          type="button"
          onClick={() => onAdvanceDays(10)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-600/90 hover:bg-red-600 text-white font-semibold"
        >
          <FastForward className="w-3 h-3" />
          {t('clock.plus10')}
        </button>
        {clockOffsetDays > 0 && (
          <button
            type="button"
            onClick={onResetClock}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
          >
            <RotateCcw className="w-3 h-3" />
            {t('clock.reset')}
          </button>
        )}
      </div>
    </div>
  );
}
