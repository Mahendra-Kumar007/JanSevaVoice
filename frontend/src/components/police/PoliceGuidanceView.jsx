import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlert, AlertTriangle, ExternalLink, PhoneCall, FileText, CheckCircle2 } from 'lucide-react';
import { OFFICIAL_POLICE_PORTALS } from '../../data/portalsData';

export default function PoliceGuidanceView({ onNavigateToGrievance }) {
  const { t } = useTranslation();
  const [hasCriminalIndicators, setHasCriminalIndicators] = useState(null); // null | 'no' | 'yes'
  const [incidentType, setIncidentType] = useState('Threat / Intimidation');
  const [incidentDate, setIncidentDate] = useState('');
  const [location, setLocation] = useState('');
  const [facts, setFacts] = useState('');
  const [draftGenerated, setDraftGenerated] = useState('');

  const handleGenerateDraft = (e) => {
    e.preventDefault();
    if (facts.trim().length < 10) return;

    const draft = `[CITIZEN DRAFT FOR PERSONAL REVIEW — NOT FILED OR SUBMITTED]
To: The Station House Officer (SHO) / Concerned Police Authority
Location / Jurisdiction: ${location || '[Insert Nearest Police Station / Area]'}

Subject: Information / Representation Regarding ${incidentType}

Respected Sir/Madam,

I wish to bring the following factual incident to your notice for assessment under applicable law:

- Nature of Incident: ${incidentType}
- Date & Approximate Time: ${incidentDate || '[Insert Date/Time]'}
- Place of Occurrence: ${location || '[Insert Exact Place]'}

Factual Summary:
${facts.trim()}

Note: Registration of an FIR or legal action depends strictly on verification of facts and applicable law by the competent police authority. This draft was prepared by the citizen for review and must be submitted in person or through an authorized official state police portal.

Name: [Insert Citizen Name]
Contact: [Insert Verified Contact]`;

    setDraftGenerated(draft);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-rose-700" />
          {t('police.title')}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {t('police.subtitle')}
        </p>
      </div>

      {/* Mandatory Safeguard Notice */}
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs sm:text-sm text-rose-950 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-extrabold">{t('police.safeguardTitle')}</div>
          <p>
            An unresolved civic or municipal service grievance (such as delayed road repair or water supply) does{' '}
            <strong>not</strong> automatically generate or file a police complaint. Whether an FIR or police action applies depends strictly on the facts and applicable law.
          </p>
        </div>
      </div>

      {/* Step 1: Neutral Triage Question */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-extrabold text-navy-900">
          {t('police.step1Title')}
        </h2>
        <p className="text-xs text-slate-600">
          For example: physical assault, credible threat to safety, theft/robbery, extortion/demand for bribe, fraud/cybercrime, or intentional destruction of property.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setHasCriminalIndicators('no');
              setDraftGenerated('');
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${
              hasCriminalIndicators === 'no'
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
          >
            No — It is a civic service delay or administrative issue
          </button>
          <button
            type="button"
            onClick={() => setHasCriminalIndicators('yes')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${
              hasCriminalIndicators === 'yes'
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
          >
            Yes — It involves a threat, offence, corruption, or cyber incident
          </button>
        </div>

        {hasCriminalIndicators === 'no' && (
          <div className="rounded-xl bg-navy-50 border border-navy-200 p-4 text-xs text-navy-900 space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
              <div>
                <strong>Recommended Path:</strong> Civic service delays should be pursued through Departmental Grievance Redressal, Citizen Charter escalation, or CPGRAMS — not a police complaint.
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateToGrievance}
              className="px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold"
            >
              Go to Civic Grievance & Escalation
            </button>
          </div>
        )}
      </div>

      {/* Step 2: Only shown if user indicates criminal/police facts */}
      {hasCriminalIndicators === 'yes' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-navy-900">
              Step 2: Neutral Questions to Prepare a Citizen Review Draft
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              This generates an editable factual draft for your personal review only. JanSeva Voice does <strong>not</strong> submit anything to police systems.
            </p>
          </div>

          <form onSubmit={handleGenerateDraft} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reported Category</label>
                <select
                  value={incidentType}
                  onChange={(e) => setIncidentType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option>Threat / Intimidation</option>
                  <option>Theft / Vandalism</option>
                  <option>Demand for Bribe / Corruption</option>
                  <option>Cyber Fraud / Online Harassment</option>
                  <option>Physical Assault / Safety Emergency</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date & Time (Approx.)</label>
                <input
                  type="text"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  placeholder="e.g. 27 Nov 2026, ~6:30 PM"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location / Area</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Near Sector 4 Market"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Factual Summary (What happened, objectively) <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={facts}
                onChange={(e) => setFacts(e.target.value)}
                placeholder="Describe only factual events you observed."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
            >
              <FileText className="w-4 h-4" />
              Generate Editable Draft for Review
            </button>
          </form>

          {draftGenerated && (
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-slate-700">
                Editable Citizen Draft (Review carefully — not automatically submitted):
              </div>
              <textarea
                rows={11}
                value={draftGenerated}
                onChange={(e) => setDraftGenerated(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-mono text-slate-800"
              />
            </div>
          )}
        </div>
      )}

      {/* Verified Official Police & Emergency Portals */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-rose-700" />
          {t('police.officialTitle')}
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {OFFICIAL_POLICE_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-xl border border-slate-200 hover:border-navy-400 hover:bg-slate-50 flex flex-col justify-between"
            >
              <div>
                <div className="font-bold text-xs text-navy-900 flex items-center justify-between gap-2">
                  <span>{portal.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-navy-600 shrink-0" />
                </div>
                <div className="text-xs font-extrabold text-rose-700 mt-1">{portal.contact}</div>
                <p className="text-[11px] text-slate-600 mt-1">{portal.scope}</p>
              </div>
              <span className="text-[11px] font-semibold text-navy-700 mt-2">{portal.url}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
