import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Gift,
  Leaf,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Scale,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { HouseholdDetail } from '../types';
import { MaterialBadge, TierBadge } from '../components/EcoBadges';
import { HouseholdModal } from '../components/HouseholdModal';

interface HouseholdDetailPageProps {
  refreshVersion: number;
  onOpenLogEvent: (householdId?: number) => void;
  onDataChanged: () => void;
}

export function HouseholdDetailPage({
  refreshVersion,
  onOpenLogEvent,
  onDataChanged,
}: HouseholdDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const householdId = Number(id);

  const [detail, setDetail] = useState<HouseholdDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!Number.isFinite(householdId)) {
      setError('Invalid household ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.getHouseholdDetail(householdId);
      setDetail(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Household not found.');
    } finally {
      setLoading(false);
    }
  }, [householdId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail, refreshVersion]);

  const handleDeleteHousehold = async () => {
    if (!detail) return;
    if (
      !window.confirm(
        `Delete ${detail.household.name} and all associated recycling events and redemptions?`
      )
    ) {
      return;
    }
    setActionError(null);
    try {
      await api.deleteHousehold(detail.household.id);
      onDataChanged();
      navigate('/households');
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to delete household.');
    }
  };

  const handleDeleteEvent = async (eventId: number) => {
    if (!window.confirm('Undo this recycling event and deduct its EcoPoints?')) return;
    setActionError(null);
    try {
      await api.deleteEvent(eventId);
      onDataChanged();
      await loadDetail();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Could not delete this recycling event.'
      );
    }
  };

  if (loading && !detail) {
    return <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />;
  }

  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link
          to="/households"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Households
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
          {error ?? 'Household not found.'}
        </div>
      </div>
    );
  }

  const { household: h, events, redemptions } = detail;

  return (
    <div className="space-y-6">
      <Link
        to="/households"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Households
      </Link>

      {/* Profile Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                {h.householdCode}
              </span>
              <TierBadge tier={h.tier} label={h.tierLabel} size="md" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{h.name}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {h.address}, {h.district}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {h.membersCount} member{h.membersCount === 1 ? '' : 's'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Joined {h.joinedDate}
              </span>
              {h.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {h.email}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenLogEvent(h.id)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Recycling
            </button>
            <Link
              to={`/rewards?householdId=${h.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <Gift className="h-3.5 w-3.5" />
              Redeem Rewards
            </Link>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => void handleDeleteHousehold()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Tier Progress Bar */}
        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              EcoTier Progress: {h.tierLabel}
            </span>
            <span className="font-semibold text-emerald-700 tabular-nums">
              {h.nextTierPoints
                ? `${Number(h.pointsToNextTier).toFixed(1)} pts to reach ${Number(h.nextTierPoints).toFixed(0)} pts`
                : 'Highest tier achieved!'}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
              style={{ width: `${Math.min(100, Number(h.tierProgressPercent))}%` }}
            />
          </div>
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {actionError}
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Wallet className="h-4 w-4 text-emerald-600" />
            Available Points
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-700 tabular-nums">
            {Number(h.availablePoints).toFixed(1)}
          </div>
          <div className="text-[11px] text-slate-400 tabular-nums">
            {Number(h.pointsRedeemed).toFixed(1)} spent
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Lifetime Earned
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {Number(h.totalPointsEarned).toFixed(1)}
          </div>
          <div className="text-[11px] text-slate-400 tabular-nums">{events.length} events</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Scale className="h-4 w-4 text-sky-500" />
            Total Weight
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {Number(h.totalWeightKg).toFixed(1)} kg
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Leaf className="h-4 w-4 text-teal-600" />
            CO₂ Saved
          </div>
          <div className="mt-2 text-2xl font-extrabold text-teal-700 tabular-nums">
            {Number(h.totalCo2SavedKg).toFixed(2)} kg
          </div>
        </div>
      </div>

      {/* History + Redemptions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-8">
          <h2 className="text-base font-bold text-slate-900">Recycling History</h2>
          {events.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No recycling events logged for this household yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    <th className="pb-2.5">Date</th>
                    <th className="pb-2.5">Material</th>
                    <th className="pb-2.5 text-right">Weight</th>
                    <th className="pb-2.5 text-right">Points</th>
                    <th className="pb-2.5 text-right">CO₂</th>
                    <th className="pb-2.5 pl-4">Notes</th>
                    <th className="pb-2.5 text-right">Undo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate-50/70">
                      <td className="py-3 text-xs text-slate-500 tabular-nums">{ev.eventDate}</td>
                      <td className="py-3">
                        <MaterialBadge material={ev.material} label={ev.materialDisplayName} />
                      </td>
                      <td className="py-3 text-right font-medium text-slate-700 tabular-nums">
                        {Number(ev.weightKg).toFixed(1)} kg
                      </td>
                      <td className="py-3 text-right font-bold text-emerald-700 tabular-nums">
                        +{Number(ev.ecoPoints).toFixed(1)}
                      </td>
                      <td className="py-3 text-right text-xs text-teal-700 tabular-nums">
                        {Number(ev.co2SavedKg).toFixed(2)} kg
                      </td>
                      <td className="max-w-[180px] truncate py-3 pl-4 text-xs text-slate-500">
                        {ev.notes || '—'}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteEvent(ev.id)}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete / undo event"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-4">
          <h2 className="text-base font-bold text-slate-900">Redeemed Vouchers</h2>
          {redemptions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">No rewards redeemed yet.</p>
              <Link
                to={`/rewards?householdId=${h.id}`}
                className="mt-2 inline-block text-xs font-semibold text-emerald-700 hover:underline"
              >
                Browse rewards catalog
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {redemptions.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900">{r.rewardTitle}</div>
                    <span className="text-xs font-bold text-emerald-700 tabular-nums">
                      -{Number(r.pointsSpent).toFixed(0)} pts
                    </span>
                  </div>
                  <div className="mt-2 rounded-lg border border-dashed border-emerald-300 bg-white px-2.5 py-1.5 text-center font-mono text-xs font-bold tracking-wider text-emerald-800">
                    {r.voucherCode}
                  </div>
                  <div className="mt-1.5 text-[11px] text-slate-500">
                    {new Date(r.redeemedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <HouseholdModal
        open={editOpen}
        household={h}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          onDataChanged();
          void loadDetail();
        }}
      />
    </div>
  );
}
