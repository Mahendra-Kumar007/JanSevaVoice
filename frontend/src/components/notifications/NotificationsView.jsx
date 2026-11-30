import React from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, AlertTriangle, Clock, Info, CheckCircle2 } from 'lucide-react';
import EmptyState from '../common/EmptyState';

export default function NotificationsView({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenComplaint,
}) {
  const { t } = useTranslation();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-saffron-600" />
            In-App Notification Center
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t('notifications.subtitle')}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read ({unreadCount})
          </button>        )}
      </div>

      <div className="rounded-xl bg-navy-50 border border-navy-200 px-4 py-3 text-xs text-navy-900">
        <strong>Delivery Channel Notice:</strong> {t('notifications.channelNotice')}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={t('notifications.emptyTitle')}
          description={t('notifications.emptyDesc')}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon =
              n.severity === 'danger'
                ? AlertTriangle
                : n.severity === 'warning'
                ? Clock
                : n.severity === 'success'
                ? CheckCircle2
                : Info;

            return (
              <div
                key={n.id}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  n.read ? 'bg-white border-slate-200 opacity-80' : 'bg-white border-navy-300 shadow-xs'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      n.severity === 'danger'
                        ? 'bg-red-100 text-red-700'
                        : n.severity === 'warning'
                        ? 'bg-saffron-100 text-saffron-700'
                        : n.severity === 'success'
                        ? 'bg-indiagreen-100 text-indiagreen-700'
                        : 'bg-navy-50 text-navy-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-navy-900 text-sm">{n.title}</span>
                      {!n.read && (
                        <span className="px-2 py-0.5 rounded-full bg-saffron-500 text-white text-[10px] font-bold">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700">{n.message}</p>
                    <div className="text-[11px] text-slate-400">
                      {new Date(n.timestamp).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.referenceId && (
                    <button
                      type="button"
                      onClick={() => {
                        onMarkRead(n.id);
                        onOpenComplaint(n.referenceId);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold"
                    >
                      Inspect
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
