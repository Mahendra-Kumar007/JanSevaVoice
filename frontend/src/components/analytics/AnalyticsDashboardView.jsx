import React, { useState, useMemo } from 'react';
import { BarChart3, CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import DemoBanner from '../common/DemoBanner';
import { DEPARTMENTS, COMPLAINT_STATUSES } from '../../data/portalsData';
import { evaluateComplaintEscalation } from '../../services/escalationEngine';

export default function AnalyticsDashboardView({ complaints, simulatedNowMs, thresholdDays }) {
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateRange, setDateRange] = useState('all'); // 'all' | '7d' | '30d'

  const filtered = useMemo(() => {
    return complaints
      .map((c) => ({ c, ev: evaluateComplaintEscalation(c, simulatedNowMs, thresholdDays) }))
      .filter(({ c, ev }) => {
        if (deptFilter !== 'All' && (c.department || c.category) !== deptFilter) return false;
        if (statusFilter !== 'All' && ev.effectiveStatus !== statusFilter) return false;
        if (dateRange !== 'all') {
          const days = dateRange === '7d' ? 7 : 30;
          const createdMs = new Date(c.created_at).getTime();
          if (simulatedNowMs - createdMs > days * 86400000) return false;
        }
        return true;
      });
  }, [complaints, deptFilter, statusFilter, dateRange, simulatedNowMs, thresholdDays]);

  const metrics = useMemo(() => {
    const total = filtered.length;
    const resolved = filtered.filter((x) => x.c.status === 'Resolved');
    const overdue = filtered.filter((x) => x.ev.isOverdue);
    const escalated = filtered.filter((x) => x.c.status === 'Escalated');
    const pending = filtered.filter(
      (x) => !['Resolved', 'Rejected', 'Draft'].includes(x.c.status)
    );

    const resolutionDurationsDays = resolved
      .filter((x) => x.c.submittedAt && x.c.resolutionDetails?.resolvedAt)
      .map(
        (x) =>
          (new Date(x.c.resolutionDetails.resolvedAt).getTime() -
            new Date(x.c.submittedAt).getTime()) /
          86400000
      )
      .filter((d) => d >= 0);

    const avgResolutionDays =
      resolutionDurationsDays.length > 0
        ? (
            resolutionDurationsDays.reduce((sum, d) => sum + d, 0) /
            resolutionDurationsDays.length
          ).toFixed(1)
        : null;

    // Department distribution
    const byDept = {};
    for (const d of DEPARTMENTS) {
      byDept[d.id] = { total: 0, resolved: 0, pending: 0, overdue: 0 };
    }
    for (const { c, ev } of filtered) {
      const key = c.department || c.category || 'Other';
      if (!byDept[key]) byDept[key] = { total: 0, resolved: 0, pending: 0, overdue: 0 };
      byDept[key].total += 1;
      if (c.status === 'Resolved') byDept[key].resolved += 1;
      else if (ev.isOverdue) byDept[key].overdue += 1;
      else if (c.status !== 'Draft' && c.status !== 'Rejected') byDept[key].pending += 1;
    }

    // Resolution trend grouped by month/year of resolution or creation
    const trendMap = {};
    for (const { c } of filtered) {
      const dateObj = new Date(c.created_at);
      const label = dateObj.toLocaleDateString('en-IN', { month: 'short', day: '2-digit' });
      if (!trendMap[label]) trendMap[label] = { logged: 0, resolved: 0 };
      trendMap[label].logged += 1;
      if (c.status === 'Resolved') trendMap[label].resolved += 1;
    }

    return {
      total,
      resolvedCount: resolved.length,
      pendingCount: pending.length,
      overdueCount: overdue.length,
      escalatedCount: escalated.length,
      avgResolutionDays,
      byDept,
      trendEntries: Object.entries(trendMap).slice(-6),
    };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-navy-700" />
          Department Accountability Dashboard
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Aggregated performance metrics computed dynamically from stored records (no hardcoded statistics).
        </p>
      </div>

      <DemoBanner title="SIMULATED DEMO ANALYTICS:">
        These metrics summarize fictional demonstration data and local browser drafts only. They do not represent real government department performance.
      </DemoBanner>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          aria-label="Filter analytics by department"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.labelEn}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter analytics by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
        >
          <option value="All">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter analytics by date range"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
        >
          <option value="all">All Time</option>
          <option value="7d">Last 7 Simulated Days</option>
          <option value="30d">Last 30 Simulated Days</option>
        </select>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500">Total Received</div>
          <div className="text-2xl font-black text-navy-900 mt-1">{metrics.total}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-indiagreen-600" /> Resolved
          </div>
          <div className="text-2xl font-black text-indiagreen-700 mt-1">{metrics.resolvedCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-saffron-600" /> Pending
          </div>
          <div className="text-2xl font-black text-saffron-600 mt-1">{metrics.pendingCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-red-600" /> Overdue
          </div>
          <div className="text-2xl font-black text-red-600 mt-1">{metrics.overdueCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500">Escalated</div>
          <div className="text-2xl font-black text-purple-700 mt-1">{metrics.escalatedCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-bold text-slate-500">Avg Resolution</div>
          <div className="text-lg font-black text-navy-900 mt-1">
            {metrics.avgResolutionDays !== null ? `${metrics.avgResolutionDays} days` : 'N/A'}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Status Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider">
            Department-Wise Status Distribution
          </h2>
          <div className="space-y-3">
            {Object.entries(metrics.byDept)
              .filter(([, counts]) => counts.total > 0)
              .map(([dept, counts]) => {
                const max = Math.max(1, metrics.total);
                const resolvedW = (counts.resolved / max) * 100;
                const pendingW = (counts.pending / max) * 100;
                const overdueW = (counts.overdue / max) * 100;
                return (
                  <div key={dept} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-800">{dept}</span>
                      <span className="text-slate-500">
                        Total: {counts.total} (R:{counts.resolved} / P:{counts.pending} / O:{counts.overdue})
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
                      <div style={{ width: `${resolvedW}%` }} className="bg-indiagreen-600 h-full" title="Resolved" />
                      <div style={{ width: `${pendingW}%` }} className="bg-saffron-500 h-full" title="Pending" />
                      <div style={{ width: `${overdueW}%` }} className="bg-red-600 h-full" title="Overdue" />
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] text-slate-600 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indiagreen-600" /> Resolved
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-saffron-500" /> Pending
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Overdue
            </span>
          </div>
        </div>

        {/* Resolution Trend */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-navy-700" />
            Record & Resolution Trend (By Date Bucket)
          </h2>
          {metrics.trendEntries.length === 0 ? (
            <p className="text-xs text-slate-500">No records in selected filter range.</p>
          ) : (
            <div className="space-y-3">
              {metrics.trendEntries.map(([label, vals]) => (
                <div key={label} className="flex items-center gap-3 text-xs">
                  <span className="w-16 font-mono text-slate-600 shrink-0">{label}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <div
                      style={{ width: `${Math.min(100, vals.logged * 25)}%` }}
                      className="h-5 rounded bg-navy-700 text-white text-[10px] font-bold flex items-center px-2 min-w-[28px]"
                    >
                      {vals.logged}
                    </div>
                    {vals.resolved > 0 && (
                      <span className="text-[11px] font-bold text-indiagreen-700">
                        ({vals.resolved} resolved)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
