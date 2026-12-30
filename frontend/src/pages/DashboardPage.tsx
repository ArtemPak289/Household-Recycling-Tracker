import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Home,
  Leaf,
  Plus,
  Scale,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { api } from '../api/client';
import type { CommunityReport, MaterialCode, RecyclingEvent } from '../types';
import { MATERIAL_CHART_COLORS, MaterialBadge, TierBadge } from '../components/EcoBadges';

interface DashboardPageProps {
  refreshVersion: number;
  onOpenLogEvent: (householdId?: number) => void;
}

export function DashboardPage({ refreshVersion, onOpenLogEvent }: DashboardPageProps) {
  const [report, setReport] = useState<CommunityReport | null>(null);
  const [recentEvents, setRecentEvents] = useState<RecyclingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [trendMode, setTrendMode] = useState<'weight' | 'points'>('weight');
  const [hoverMaterial, setHoverMaterial] = useState<MaterialCode | null>(null);
  const [pinned, setPinned] = useState<MaterialCode | null>(null);

  const activeMaterial = hoverMaterial ?? pinned;
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([api.getCommunityReport(), api.getEvents()])
      .then(([summary, events]) => {
        if (!active) return;
        setReport(summary);
        setRecentEvents(events.slice(0, 6));
      })
      .catch(() => {
        if (active) setError('Could not load community data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshVersion, retry]);

  const donutSegments = useMemo(() => {
    if (!report || report.materialBreakdown.length === 0) return [];
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return report.materialBreakdown.map((item) => {
      const share = Number(item.sharePercent) / 100;
      const length = share * circumference;
      const segment = {
        ...item,
        color: MATERIAL_CHART_COLORS[item.material] ?? '#10b981',
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return segment;
    });
  }, [report]);

  const highlightedMaterial = useMemo(() => {
    if (!report || report.materialBreakdown.length === 0) return null;
    if (activeMaterial) {
      return report.materialBreakdown.find((m) => m.material === activeMaterial) ?? null;
    }
    return report.materialBreakdown[0];
  }, [report, activeMaterial]);

  const maxTrendValue = useMemo(() => {
    if (!report || report.monthlyTrend.length === 0) return 1;
    const max = Math.max(
      ...report.monthlyTrend.map((m) =>
        trendMode === 'weight' ? Number(m.totalWeightKg) : Number(m.totalPoints)
      )
    );
    return max > 0 ? max : 1;
  }, [report, trendMode]);

  if (loading && !report) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="community-stats grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        {error ?? 'Failed to load community report.'}
        <button className="ml-3 font-bold underline" onClick={() => setRetry(value => value + 1)}>Retry</button>
      </div>
    );
  }

  const goalPct = Math.min(100, Number(report.monthlyGoalProgressPercent));

  return (
    <div className="overview space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Community overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Recycling, rewards and progress across your districts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={api.getHouseholdsCsvUrl()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Households CSV
          </a>
          <a
            href={api.getEventsCsvUrl()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Events CSV
          </a>
          <button
            type="button"
            onClick={() => onOpenLogEvent()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Log Recycling
          </button>
        </div>
      </div>

      {/* Monthly recycling goal Banner */}
      <div className="goal-panel">
        <div className="goal-copy">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest">
              <Target className="h-3.5 w-3.5" />
              Monthly recycling goal
            </div>
            <h2 className="text-xl font-bold">
              {Number(report.currentMonthWeightKg).toFixed(1)} <span>kg recycled</span>
            </h2>
            <p className="text-sm text-emerald-100">
              {goalPct >= 100
                ? 'Goal reached! Every extra kilo counts.'
                : `${(Number(report.monthlyGoalKg) - Number(report.currentMonthWeightKg)).toFixed(1)} kg remaining to reach our ${Number(report.monthlyGoalKg).toFixed(0)} kg target.`}
            </p>
          </div>
          <div className="goal-progress">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span>Progress</span>
              <span className="tabular-nums">{goalPct.toFixed(1)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/70" role="progressbar" aria-label="Goal progress" aria-valuenow={goalPct}>
              <div
                className="h-full rounded-full bg-emerald-800 transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="community-stats grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Recycled
            </span>
            <div className="rounded-xl bg-sky-50 p-2 text-sky-600">
              <Scale className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900 tabular-nums">
            {Number(report.totalWeightKg).toFixed(1)} kg
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {report.totalEvents} logged drop-offs
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              EcoPoints Earned
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900 tabular-nums">
            {Number(report.totalPointsEarned).toLocaleString(undefined, { maximumFractionDigits: 1 })}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {Number(report.totalPointsRedeemed).toLocaleString(undefined, { maximumFractionDigits: 1 })}{' '}
            redeemed for rewards
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              CO₂ Prevented
            </span>
            <div className="rounded-xl bg-teal-50 p-2 text-teal-600">
              <Leaf className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900 tabular-nums">
            {Number(report.totalCo2SavedKg).toFixed(1)} kg
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Estimated carbon footprint offset
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Households
            </span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
              <Home className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-extrabold text-slate-900 tabular-nums">
            {report.totalHouseholds}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across {report.districts.length} district{report.districts.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 6-Month Trend Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Six-month trend</h2>
              <p className="text-xs text-slate-500">Monthly recycling output across all districts</p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                aria-pressed={trendMode === 'weight'}
                onClick={() => setTrendMode('weight')}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  trendMode === 'weight'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Weight (kg)
              </button>
              <button
                type="button"
                aria-pressed={trendMode === 'points'}
                onClick={() => setTrendMode('points')}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  trendMode === 'points'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EcoPoints
              </button>
            </div>
          </div>

          <div className="trend mt-6 flex h-56 items-end gap-2 sm:gap-4">
            {report.monthlyTrend.map((point) => {
              const value =
                trendMode === 'weight' ? Number(point.totalWeightKg) : Number(point.totalPoints);
              const heightPct = (value / maxTrendValue) * 100;
              return (
                <div key={point.month} className="group flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
                  <div className="text-[11px] font-semibold text-slate-600 tabular-nums">
                    {trendMode === 'weight'
                      ? `${value.toFixed(0)} kg`
                      : `${value.toFixed(0)} pts`}
                  </div>
                  <div className="relative flex h-40 w-full items-end overflow-hidden rounded-xl bg-slate-100">
                    <div
                      className={`w-full rounded-xl transition-all duration-500 ${
                        trendMode === 'weight'
                          ? 'bg-gradient-to-t from-emerald-600 to-teal-400 group-hover:from-emerald-700'
                          : 'bg-gradient-to-t from-amber-500 to-yellow-400 group-hover:from-amber-600'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-slate-700">
                      {point.label.split(' ')[0]}
                    </div>
                    <div className="text-[10px] text-slate-400 tabular-nums">
                      {point.eventCount} evt{point.eventCount === 1 ? '' : 's'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Material Breakdown Donut */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">Material mix</h2>
          <p className="text-xs text-slate-500">Select a material to keep its share in view</p>

          {report.materialBreakdown.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No recycling events logged yet.
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row lg:flex-col 2xl:flex-row">
              <div className="relative h-44 w-44 shrink-0">
                <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="64"
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="22"
                  />
                  {donutSegments.map((seg) => {
                    const isActive =
                      activeMaterial === null || activeMaterial === seg.material;
                    return (
                      <circle
                        key={seg.material}
                        cx="80"
                        cy="80"
                        r="64"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={activeMaterial === seg.material ? 26 : 22}
                        strokeDasharray={seg.dashArray}
                        strokeDashoffset={seg.dashOffset}
                        opacity={isActive ? 1 : 0.35}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoverMaterial(seg.material)}
                        onMouseLeave={() => setHoverMaterial(null)}
                        onClick={() =>
                          setPinned((prev) =>
                            prev === seg.material ? null : seg.material
                          )
                        }
                      />
                    );
                  })}
                </svg>
                {highlightedMaterial && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      {highlightedMaterial.displayName}
                    </span>
                    <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                      {Number(highlightedMaterial.sharePercent).toFixed(1)}%
                    </span>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {Number(highlightedMaterial.totalWeightKg).toFixed(1)} kg
                    </span>
                  </div>
                )}
              </div>

              <div className="grid w-full flex-1 grid-cols-1 gap-1.5">
                {report.materialBreakdown.map((item) => {
                  const selected = activeMaterial === item.material;
                  return (
                    <button
                      key={item.material}
                      aria-pressed={pinned === item.material}
                      type="button"
                      onMouseEnter={() => setHoverMaterial(item.material)}
                      onMouseLeave={() => setHoverMaterial(null)}
                      onClick={() =>
                        setPinned((prev) =>
                          prev === item.material ? null : item.material
                        )
                      }
                      className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        selected ? 'bg-slate-100' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              MATERIAL_CHART_COLORS[item.material] ?? '#10b981',
                          }}
                        />
                        {item.displayName}
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {Number(item.totalWeightKg).toFixed(1)} kg
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Top Household Spotlight + Recent Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top Household Spotlight */}
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-6 shadow-xs lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
            <Trophy className="h-4 w-4" />
            Top Household
          </div>
          {report.topHousehold ? (
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-bold text-slate-900">
                    {report.topHousehold.name}
                  </h3>
                  <TierBadge
                    tier={report.topHousehold.tier}
                    label={report.topHousehold.tierLabel}
                  />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {report.topHousehold.householdCode} • {report.topHousehold.district}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-amber-100 bg-white/80 p-3 text-center">
                <div>
                  <div className="text-[11px] text-slate-500">Points</div>
                  <div className="text-sm font-bold text-emerald-700 tabular-nums">
                    {Number(report.topHousehold.totalPointsEarned).toFixed(0)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Weight</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums">
                    {Number(report.topHousehold.totalWeightKg).toFixed(1)} kg
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">CO₂</div>
                  <div className="text-sm font-bold text-teal-700 tabular-nums">
                    {Number(report.topHousehold.totalCo2SavedKg).toFixed(1)} kg
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/households/${report.topHousehold.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  View Profile
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/leaderboard"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Rankings
                </Link>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Register a household and log recycling to crown a leader.
            </p>
          )}
        </div>

        {/* Recent Events */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Recycling Activity</h2>
              <p className="text-xs text-slate-500">Latest drop-offs across the community</p>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentEvents.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No recycling events recorded yet.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    <th className="pb-2.5">Date</th>
                    <th className="pb-2.5">Household</th>
                    <th className="pb-2.5">Material</th>
                    <th className="pb-2.5 text-right">Weight</th>
                    <th className="pb-2.5 text-right">EcoPoints</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50/70">
                      <td className="py-3 text-xs text-slate-500 tabular-nums">{ev.eventDate}</td>
                      <td className="py-3">
                        <Link
                          to={`/households/${ev.householdId}`}
                          className="font-medium text-slate-900 hover:text-emerald-700"
                        >
                          {ev.householdName}
                        </Link>
                      </td>
                      <td className="py-3">
                        <MaterialBadge
                          material={ev.material}
                          label={ev.materialDisplayName}
                        />
                      </td>
                      <td className="py-3 text-right font-medium text-slate-700 tabular-nums">
                        {Number(ev.weightKg).toFixed(1)} kg
                      </td>
                      <td className="py-3 text-right font-bold text-emerald-700 tabular-nums">
                        +{Number(ev.ecoPoints).toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
