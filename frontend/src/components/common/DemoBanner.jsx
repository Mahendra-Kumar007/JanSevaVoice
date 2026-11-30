import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

export default function DemoBanner({ variant = 'warning', title, children }) {
  const isWarning = variant === 'warning';
  return (
    <div
      role="status"
      className={`rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-start gap-3 ${
        isWarning
          ? 'bg-saffron-50/90 border-saffron-200 text-slate-800'
          : 'bg-navy-50 border-navy-200 text-navy-900'
      }`}
    >
      {isWarning ? (
        <AlertTriangle className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
      ) : (
        <Info className="w-4 h-4 text-navy-600 shrink-0 mt-0.5" />
      )}
      <div className="leading-relaxed">
        {title && <span className="font-bold mr-1.5">{title}</span>}
        <span>{children}</span>
      </div>
    </div>
  );
}
