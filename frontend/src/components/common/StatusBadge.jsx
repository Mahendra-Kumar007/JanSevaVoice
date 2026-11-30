import React from 'react';

const STATUS_STYLES = {
  Draft: 'bg-slate-100 text-slate-700 border-slate-300',
  Submitted: 'bg-sky-50 text-sky-800 border-sky-200',
  Assigned: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  'Action Taken': 'bg-cyan-50 text-cyan-800 border-cyan-200',
  Resolved: 'bg-indiagreen-50 text-indiagreen-800 border-indiagreen-500/40',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  Escalated: 'bg-purple-50 text-purple-800 border-purple-200',
  Overdue: 'bg-red-50 text-red-800 border-red-300',
};

const DOT_STYLES = {
  Draft: 'bg-slate-500',
  Submitted: 'bg-sky-600',
  Assigned: 'bg-indigo-600',
  'Under Review': 'bg-amber-600',
  'Action Taken': 'bg-cyan-600',
  Resolved: 'bg-indiagreen-600',
  Rejected: 'bg-rose-600',
  Escalated: 'bg-purple-600',
  Overdue: 'bg-red-600',
};

export default function StatusBadge({ status, size = 'sm' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Draft;
  const dot = DOT_STYLES[status] || DOT_STYLES.Draft;
  const padding = size === 'lg' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-bold border ${padding} ${style}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}
