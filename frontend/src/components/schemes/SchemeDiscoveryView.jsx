import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, BookOpenCheck, ExternalLink, AlertTriangle, FileCheck } from 'lucide-react';
import { SCHEMES_DATA, SCHEME_CATEGORIES } from '../../data/schemesData';
import EmptyState from '../common/EmptyState';

export default function SchemeDiscoveryView({ initialSearch = '' }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  const filtered = useMemo(() => {
    return SCHEMES_DATA.filter((scheme) => {
      if (category !== 'All' && scheme.category !== category) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        scheme.name.toLowerCase().includes(q) ||
        scheme.nameHi.toLowerCase().includes(q) ||
        scheme.category.toLowerCase().includes(q) ||
        scheme.purpose.toLowerCase().includes(q) ||
        scheme.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [search, category]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
          <BookOpenCheck className="w-6 h-6 text-indiagreen-700" />
          Government Scheme Discovery
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {t('schemes.subtitle')}
        </p>
      </div>

      {/* Mandatory Eligibility Disclaimer */}
      <div className="rounded-xl bg-saffron-50 border border-saffron-200 p-4 text-xs sm:text-sm text-slate-800 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
        <div>
          <strong>{t('schemes.disclaimerTitle')}</strong> {t('schemes.disclaimerBody')}
        </div>
      </div>

      {/* Search + Categories */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('schemes.searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-200"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {SCHEME_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                category === cat
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Scheme Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpenCheck}
          title="No schemes matched your search"
          description="Try selecting 'All' categories or searching simpler keywords like health, scholarship, kisan, or pension."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((s) => (
            <article
              key={s.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between space-y-4 ${
                s.isUnverifiedDemoSample ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-navy-50 text-navy-800 border border-navy-200">
                    {s.category}
                  </span>
                  {s.isUnverifiedDemoSample ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-950">
                      UNVERIFIED DEMO SAMPLE
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indiagreen-50 text-indiagreen-800 border border-indiagreen-500/30">
                      Official Portal Linked
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-navy-900">{s.name}</h2>
                  <div className="text-xs font-medium text-slate-500">{s.nameHi} • {s.ministry}</div>
                </div>

                <div className="text-xs space-y-2 text-slate-700">
                  <div>
                    <strong className="text-slate-900">Purpose:</strong> {s.purpose}
                  </div>
                  <div>
                    <strong className="text-slate-900">Eligibility Summary:</strong> {s.eligibilitySummary}
                  </div>
                  <div>
                    <strong className="text-slate-900">Benefits:</strong> {s.benefits}
                  </div>
                  <div>
                    <strong className="text-slate-900">Required Documents:</strong>
                    <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-600">
                      {s.requiredDocuments.map((doc, idx) => (
                        <li key={idx}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong className="text-slate-900">Application Process:</strong> {s.applicationProcess}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <FileCheck className="w-3.5 h-3.5 text-indiagreen-700" />
                  Verify norms on official site
                </span>
                <a
                  href={s.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold"
                >
                  <span>{s.officialPortalLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
