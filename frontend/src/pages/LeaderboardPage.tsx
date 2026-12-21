import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, MapPin, Medal, Trophy } from 'lucide-react';
import { api } from '../api/client';
import type { CommunityReport } from '../types';
import { TierBadge } from '../components/EcoBadges';

export function LeaderboardPage({ refreshVersion }: { refreshVersion: number }) {
  const [report, setReport] = useState<CommunityReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getCommunityReport()
      .then((data) => {
        if (active) setReport(data);
      })
      .catch(() => {
        if (active) setError('Could not load leaderboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshVersion]);

  if (loading && !report) {
    return <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />;
  }

  if (error || !report) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        {error ?? 'Failed to load leaderboard.'}
      </div>
    );
  }

  const podium = report.leaderboard.slice(0, 3);
  const first = podium[0];
  const second = podium[1];
  const third = podium[2];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Leaderboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Celebrating our top recycling households and highest-impact districts.
        </p>
      </div>

      {/* Top 3 Podium */}
      {podium.length > 0 && (
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
          {/* 2nd Place */}
          {second ? (
            <Link
              to={`/households/${second.id}`}
              className="order-2 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:shadow-md md:order-1"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <Medal className="h-6 w-6" />
              </div>
              <div className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                #2 Runner Up
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{second.name}</h3>
              <p className="text-xs text-slate-500">{second.district}</p>
              <div className="mt-3 text-2xl font-extrabold text-emerald-700 tabular-nums">
                {Number(second.totalPointsEarned).toFixed(0)} pts
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                {Number(second.totalWeightKg).toFixed(1)} kg • {Number(second.totalCo2SavedKg).toFixed(1)} kg CO₂
              </div>
              <div className="mt-3 flex justify-center">
                <TierBadge tier={second.tier} label={second.tierLabel} />
              </div>
            </Link>
          ) : (
            <div className="hidden md:order-1 md:block" />
          )}

          {/* 1st Place */}
          {first && (
            <Link
              to={`/households/${first.id}`}
              className="order-1 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-emerald-50 p-6 text-center shadow-md transition hover:-translate-y-0.5 hover:shadow-lg md:order-2 md:py-8"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-white shadow-sm">
                <Crown className="h-7 w-7" />
              </div>
              <div className="mt-2.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                #1 Champion
              </div>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900">{first.name}</h3>
              <p className="text-xs text-slate-500">{first.district}</p>
              <div className="mt-3 text-3xl font-extrabold text-emerald-700 tabular-nums">
                {Number(first.totalPointsEarned).toFixed(0)} pts
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                {Number(first.totalWeightKg).toFixed(1)} kg • {Number(first.totalCo2SavedKg).toFixed(1)} kg CO₂
              </div>
              <div className="mt-3 flex justify-center">
                <TierBadge tier={first.tier} label={first.tierLabel} size="md" />
              </div>
            </Link>
          )}

          {/* 3rd Place */}
          {third && (
            <Link
              to={`/households/${third.id}`}
              className="order-3 rounded-2xl border border-orange-200 bg-white p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <Trophy className="h-6 w-6" />
              </div>
              <div className="mt-2 text-xs font-bold uppercase tracking-wider text-orange-700">
                #3 Third Place
              </div>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{third.name}</h3>
              <p className="text-xs text-slate-500">{third.district}</p>
              <div className="mt-3 text-2xl font-extrabold text-emerald-700 tabular-nums">
                {Number(third.totalPointsEarned).toFixed(0)} pts
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                {Number(third.totalWeightKg).toFixed(1)} kg • {Number(third.totalCo2SavedKg).toFixed(1)} kg CO₂
              </div>
              <div className="mt-3 flex justify-center">
                <TierBadge tier={third.tier} label={third.tierLabel} />
              </div>
            </Link>
          )}
        </div>
      )}

      {/* Full Ranked Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Full Community Rankings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Household</th>
                <th className="px-5 py-3">District</th>
                <th className="px-5 py-3">Tier</th>
                <th className="px-5 py-3 text-right">Events</th>
                <th className="px-5 py-3 text-right">Weight</th>
                <th className="px-5 py-3 text-right">CO₂ Saved</th>
                <th className="px-5 py-3 text-right">EcoPoints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.leaderboard.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3 font-bold text-slate-700 tabular-nums">
                    #{entry.rank}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      to={`/households/${entry.id}`}
                      className="font-semibold text-slate-900 hover:text-emerald-700"
                    >
                      {entry.name}
                    </Link>
                    <span className="ml-2 text-[11px] text-slate-400">{entry.householdCode}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{entry.district}</td>
                  <td className="px-5 py-3">
                    <TierBadge tier={entry.tier} label={entry.tierLabel} />
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-slate-600 tabular-nums">
                    {entry.eventsCount}
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-slate-700 tabular-nums">
                    {Number(entry.totalWeightKg).toFixed(1)} kg
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-teal-700 tabular-nums">
                    {Number(entry.totalCo2SavedKg).toFixed(1)} kg
                  </td>
                  <td className="px-5 py-3 text-right font-extrabold text-emerald-700 tabular-nums">
                    {Number(entry.totalPointsEarned).toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* District Performance Breakdown */}
      <div>
        <h2 className="mb-3 text-base font-bold text-slate-900">District Performance</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {report.districtBreakdown.map((d) => (
            <div
              key={d.district}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <h3 className="font-bold text-slate-900">{d.district}</h3>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {d.householdCount} hh
                </span>
              </div>
              <div className="mt-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Points</span>
                  <span className="font-bold text-emerald-700 tabular-nums">
                    {Number(d.totalPointsEarned).toFixed(0)} pts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Weight Recycled</span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {Number(d.totalWeightKg).toFixed(1)} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">CO₂ Prevented</span>
                  <span className="font-semibold text-teal-700 tabular-nums">
                    {Number(d.totalCo2SavedKg).toFixed(1)} kg
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
