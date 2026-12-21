import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { HouseholdSummary, MaterialInfo, RecyclingEvent } from '../types';
import { MaterialBadge } from '../components/EcoBadges';

interface ActivityLogPageProps {
  refreshVersion: number;
  onOpenLogEvent: (householdId?: number) => void;
  onDataChanged: () => void;
}

export function ActivityLogPage({
  refreshVersion,
  onOpenLogEvent,
  onDataChanged,
}: ActivityLogPageProps) {
  const [events, setEvents] = useState<RecyclingEvent[]>([]);
  const [households, setHouseholds] = useState<HouseholdSummary[]>([]);
  const [materials, setMaterials] = useState<MaterialInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [householdId, setHouseholdId] = useState('');
  const [material, setMaterial] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    Promise.all([api.getHouseholds({ sortBy: 'name' }), api.getMaterials()])
      .then(([hh, mat]) => {
        setHouseholds(hh);
        setMaterials(mat);
      })
      .catch(() => {
        // Ignore dropdown load errors; main table reports errors
      });
  }, [refreshVersion]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.getEvents({
        householdId: householdId ? Number(householdId) : undefined,
        material: material || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      });
      setEvents(list);
    } catch {
      setError('Failed to load recycling activity.');
    } finally {
      setLoading(false);
    }
  }, [householdId, material, fromDate, toDate]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents, refreshVersion]);

  const summary = useMemo(
    () =>
      events.reduce(
        (acc, e) => ({
          weight: acc.weight + Number(e.weightKg),
          points: acc.points + Number(e.ecoPoints),
          co2: acc.co2 + Number(e.co2SavedKg),
        }),
        { weight: 0, points: 0, co2: 0 }
      ),
    [events]
  );

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this recycling event and deduct its EcoPoints?')) return;
    setError(null);
    try {
      await api.deleteEvent(id);
      onDataChanged();
      await loadEvents();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to delete recycling event.'
      );
    }
  };

  const clearFilters = () => {
    setHouseholdId('');
    setMaterial('');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Activity Log</h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter, audit, export, or undo community recycling drop-offs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={api.getEventsCsvUrl()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => onOpenLogEvent()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Log Event
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <select
          value={householdId}
          onChange={(e) => setHouseholdId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
        >
          <option value="">All Households</option>
          {households.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>

        <select
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
        >
          <option value="">All Materials</option>
          {materials.map((m) => (
            <option key={m.code} value={m.code}>
              {m.displayName}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="From date"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
        />

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label="To date"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
        />

        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Filters
        </button>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Matching Events
          </div>
          <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{events.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Total Weight
          </div>
          <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
            {summary.weight.toFixed(1)} kg
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            EcoPoints Earned
          </div>
          <div className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
            +{summary.points.toFixed(1)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            CO₂ Prevented
          </div>
          <div className="mt-1 text-lg font-bold text-teal-700 tabular-nums">
            {summary.co2.toFixed(2)} kg
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading && events.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No recycling events match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Household</th>
                  <th className="px-5 py-3">Material</th>
                  <th className="px-5 py-3 text-right">Weight</th>
                  <th className="px-5 py-3 text-right">EcoPoints</th>
                  <th className="px-5 py-3 text-right">CO₂</th>
                  <th className="px-5 py-3">Notes</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-500 tabular-nums">
                      {ev.eventDate}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <Link
                        to={`/households/${ev.householdId}`}
                        className="font-medium text-slate-900 hover:text-emerald-700"
                      >
                        {ev.householdName}
                      </Link>
                      <span className="ml-2 text-[11px] text-slate-400">{ev.householdCode}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <MaterialBadge material={ev.material} label={ev.materialDisplayName} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-medium text-slate-700 tabular-nums">
                      {Number(ev.weightKg).toFixed(1)} kg
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-bold text-emerald-700 tabular-nums">
                      +{Number(ev.ecoPoints).toFixed(1)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-xs text-teal-700 tabular-nums">
                      {Number(ev.co2SavedKg).toFixed(2)} kg
                    </td>
                    <td className="max-w-[220px] truncate px-5 py-3 text-xs text-slate-500">
                      {ev.notes || '—'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDelete(ev.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="Delete event"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
