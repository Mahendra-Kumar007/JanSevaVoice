import React from 'react';
import { Scale, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function PrivacyLegalView() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
          <Scale className="w-6 h-6 text-navy-700" />
          Privacy Notice, Security & Legal Disclaimer
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Transparent boundaries, data minimization, and non-official status of JanSeva Voice MVP.
        </p>
      </div>

      <div className="bg-saffron-50 border border-saffron-200 rounded-2xl p-5 flex items-start gap-3 text-sm text-slate-800">
        <AlertTriangle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
        <div>
          <h2 className="font-extrabold text-slate-900">Not an Official Government Portal</h2>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed">
            JanSeva Voice ("Awaaz Aapki, Seva Sabki.") is a civic-technology hackathon prototype. It is{' '}
            <strong>not</strong> affiliated with, endorsed by, or connected to any central, state, municipal, or police authority. Saving a complaint or approving a demo escalation inside this app does <strong>not</strong> guarantee official government action or legal filing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center gap-2 font-extrabold text-navy-900 text-sm">
            <Lock className="w-4 h-4 text-navy-700" />
            Data Minimization & Local Storage
          </div>
          <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
            <li>Only minimum necessary fields are requested (name, ward/locality, grievance summary).</li>
            <li>Never enter Aadhaar numbers, PAN, bank credentials, or passwords.</li>
            <li>MVP data is persisted locally in your browser <code>localStorage</code> (with optional FastAPI local demo persistence if started).</li>
            <li>Public transparency views exclude personal citizen names and contact placeholders.</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center gap-2 font-extrabold text-navy-900 text-sm">
            <ShieldCheck className="w-4 h-4 text-indiagreen-700" />
            Security, Voice & AI Integrity
          </div>
          <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
            <li>Zero API keys, tokens, or secrets are stored in frontend source code.</li>
            <li>Optional AI proxy endpoints are configured strictly via environment variables (<code>.env.example</code>).</li>
            <li>Speech recognition runs through the browser&apos;s native Web Speech API where permitted by the user.</li>
            <li>Fictional demo officers and sample records are always labeled as demo data.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
