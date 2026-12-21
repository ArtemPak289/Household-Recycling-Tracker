import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Leaf, Sparkles, X } from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { HouseholdSummary, MaterialCode, MaterialInfo, RecyclingEvent } from '../types';
import { MATERIAL_CHART_COLORS } from './EcoBadges';

const WEIGHT_CHIPS = [1, 2.5, 5, 10];

interface LogEventModalProps {
  open: boolean;
  defaultHouseholdId?: number | null;
  onClose: () => void;
  onLogged: (event: RecyclingEvent) => void;
}

export function LogEventModal({
  open,
  defaultHouseholdId,
  onClose,
  onLogged,
}: LogEventModalProps) {
  const [households, setHouseholds] = useState<HouseholdSummary[]>([]);
  const [materials, setMaterials] = useState<MaterialInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const [householdId, setHouseholdId] = useState<string>('');
  const [material, setMaterial] = useState<MaterialCode>('PLASTIC');
  const [weightKg, setWeightKg] = useState<string>('2.5');
  const [eventDate, setEventDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError(null);
    setLoading(true);
    setEventDate(new Date().toISOString().slice(0, 10));
    setNotes('');
    setWeightKg('2.5');

    Promise.all([api.getHouseholds({ sortBy: 'name' }), api.getMaterials()])
      .then(([hhList, matList]) => {
        if (!active) return;
        setHouseholds(hhList);
        setMaterials(matList);
        if (defaultHouseholdId && hhList.some((h) => h.id === defaultHouseholdId)) {
          setHouseholdId(String(defaultHouseholdId));
        } else if (hhList.length > 0) {
          setHouseholdId(String(hhList[0].id));
        }
        if (matList.length > 0) {
          setMaterial(matList[0].code);
        }
      })
      .catch(() => {
        if (active) setError('Could not load households or material catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, defaultHouseholdId]);

  const selectedMaterial = useMemo(
    () => materials.find((m) => m.code === material) ?? null,
    [materials, material]
  );

  const parsedWeight = Number.parseFloat(weightKg);
  const validWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const previewPoints = selectedMaterial ? validWeight * selectedMaterial.pointsPerKg : 0;
  const previewCo2 = selectedMaterial ? validWeight * selectedMaterial.co2SavedPerKg : 0;

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!householdId) {
      setError('Please select a household first.');
      return;
    }
    if (validWeight <= 0) {
      setError('Weight must be greater than 0 kg.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const event = await api.logEvent({
        householdId: Number(householdId),
        material,
        weightKg: validWeight,
        eventDate: eventDate || undefined,
        notes: notes.trim() || undefined,
      });
      onLogged(event);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to log recycling event.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Log Recycling Event</h2>
            <p className="text-xs text-slate-500">
              Select a household, material stream, and weight to award EcoPoints.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">Loading catalog...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Household *
                  </label>
                  <select
                    required
                    value={householdId}
                    onChange={(e) => setHouseholdId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {households.length === 0 && <option value="">No households yet</option>}
                    {households.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.householdCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Date *</label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Material Type *
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {materials.map((m) => {
                    const selected = m.code === material;
                    const color = MATERIAL_CHART_COLORS[m.code];
                    return (
                      <button
                        key={m.code}
                        type="button"
                        onClick={() => setMaterial(m.code)}
                        className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                          selected
                            ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span className="truncate text-xs font-semibold text-slate-900">
                            {m.displayName}
                          </span>
                        </div>
                        <div className="mt-1.5 text-[11px] font-medium text-emerald-700 tabular-nums">
                          {m.pointsPerKg} pts/kg
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {Number(m.co2SavedPerKg).toFixed(1)} kg CO₂/kg
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Weight (kg) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    max="10000"
                    step="0.01"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium tabular-nums outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {WEIGHT_CHIPS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setWeightKg(String(val))}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition tabular-nums ${
                          Number(weightKg) === val
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {val} kg
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Notes <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Clean sorted bottles and containers"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* Live Impact Preview */}
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                      Estimated EcoPoints
                    </div>
                    <div className="text-xl font-extrabold text-emerald-900 tabular-nums">
                      +{previewPoints.toFixed(1)} pts
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                      CO₂ Saved
                    </div>
                    <div className="text-xl font-extrabold text-teal-900 tabular-nums">
                      {previewCo2.toFixed(2)} kg
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || loading || households.length === 0}
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? 'Logging...' : 'Log Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
