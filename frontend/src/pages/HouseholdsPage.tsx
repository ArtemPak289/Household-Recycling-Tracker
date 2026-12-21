import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  MapPin,
  Plus,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import type { HouseholdSummary } from '../types';
import { TierBadge } from '../components/EcoBadges';
import { HouseholdModal } from '../components/HouseholdModal';

interface HouseholdsPageProps {
  refreshVersion: number;
  onOpenLogEvent: (householdId?: number) => void;
}

export function HouseholdsPage({ refreshVersion, onOpenLogEvent }: HouseholdsPageProps) {
  const [households, setHouseholds] = useState<HouseholdSummary[]>([]);
  const [allDistricts, setAllDistricts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('');
  const [sortBy, setSortBy] = useState('points');
  const [modalOpen, setModalOpen] = useState(false);

  const loadHouseholds = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getHouseholds({ search, district, sortBy });
      setHouseholds(data);
      if (!search && !district) {
        const unique = Array.from(new Set(data.map((h) => h.district))).sort((a, b) =>
          a.localeCompare(b)
        );
        setAllDistricts(unique);
      }
    } catch {
      setError('Failed to load households.');
    } finally {
      setLoading(false);
    }
  }, [search, district, sortBy]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHouseholds();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadHouseholds, refreshVersion]);

  const totals = useMemo(
    () =>
      households.reduce(
        (acc, h) => ({
          points: acc.points + Number(h.totalPointsEarned),
          weight: acc.weight + Number(h.totalWeightKg),
        }),
        { points: 0, weight: 0 }
      ),
    [households]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Households</h1>
          <p className="mt-1 text-sm text-slate-500">
            {households.length} household{households.length === 1 ? '' : 's'} •{' '}
            {totals.weight.toFixed(1)} kg recycled • {totals.points.toFixed(0)} EcoPoints earned
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={api.getHouseholdsCsvUrl()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Register Household
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code, address, or district..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
          >
            <option value="">All Districts</option>
            {allDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
          >
            <option value="points">Sort: EcoPoints</option>
            <option value="weight">Sort: Weight (kg)</option>
            <option value="recent">Sort: Recently Joined</option>
            <option value="name">Sort: Name (A–Z)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && households.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : households.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-600">No households match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDistrict('');
            }}
            className="mt-3 text-xs font-semibold text-emerald-700 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {households.map((h) => (
            <div
              key={h.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {h.householdCode}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{h.name}</h3>
                  </div>
                  <TierBadge tier={h.tier} label={h.tierLabel} />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {h.district}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {h.membersCount} member{h.membersCount === 1 ? '' : 's'}
                  </span>
                </div>

                {/* Tier Progress */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-500">Tier progress</span>
                    <span className="font-semibold text-emerald-700 tabular-nums">
                      {h.nextTierPoints
                        ? `${Number(h.pointsToNextTier).toFixed(0)} pts to next`
                        : 'Max tier reached'}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                      style={{ width: `${Math.min(100, Number(h.tierProgressPercent))}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                  <div>
                    <div className="text-[11px] text-slate-500">Available</div>
                    <div className="text-sm font-bold text-emerald-700 tabular-nums">
                      {Number(h.availablePoints).toFixed(0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Weight</div>
                    <div className="text-sm font-bold text-slate-900 tabular-nums">
                      {Number(h.totalWeightKg).toFixed(1)} kg
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">CO₂</div>
                    <div className="text-sm font-bold text-teal-700 tabular-nums">
                      {Number(h.totalCo2SavedKg).toFixed(1)} kg
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onOpenLogEvent(h.id)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log
                </button>
                <Link
                  to={`/households/${h.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <HouseholdModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadHouseholds()}
      />
    </div>
  );
}
