import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { HouseholdSummary } from '../types';

const DISTRICT_SUGGESTIONS = ['Greenwood', 'Riverside', 'Oakridge', 'Downtown', 'Central'];

interface HouseholdModalProps {
  open: boolean;
  household?: HouseholdSummary | null;
  onClose: () => void;
  onSaved: (saved: HouseholdSummary) => void;
}

export function HouseholdModal({ open, household, onClose, onSaved }: HouseholdModalProps) {
  const isEditing = Boolean(household);

  const [householdCode, setHouseholdCode] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Central');
  const [membersCount, setMembersCount] = useState('2');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setError(null);
    setFieldErrors({});
    if (household) {
      setHouseholdCode(household.householdCode);
      setName(household.name);
      setAddress(household.address);
      setDistrict(household.district);
      setMembersCount(String(household.membersCount));
      setEmail(household.email ?? '');
    } else {
      setHouseholdCode('');
      setName('');
      setAddress('');
      setDistrict('Central');
      setMembersCount('2');
      setEmail('');
    }
  }, [open, household]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const parsedMembers = Math.max(1, Number.parseInt(membersCount, 10) || 1);
      const saved = isEditing && household
        ? await api.updateHousehold(household.id, {
            name: name.trim(),
            address: address.trim(),
            district: district.trim() || 'Central',
            membersCount: parsedMembers,
            email: email.trim() || undefined,
          })
        : await api.createHousehold({
            householdCode: householdCode.trim() || undefined,
            name: name.trim(),
            address: address.trim(),
            district: district.trim() || 'Central',
            membersCount: parsedMembers,
            email: email.trim() || undefined,
          });
      onSaved(saved);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError('Unable to save household. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? 'Edit Household' : 'Register Household'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? `Updating ${household?.householdCode}`
                : 'Leave code blank to auto-generate (e.g., HH-107).'}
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

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {!isEditing && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Household Code <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={householdCode}
                  onChange={(e) => setHouseholdCode(e.target.value)}
                  placeholder="HH-107"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
                {fieldErrors.householdCode && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.householdCode}</p>
                )}
              </div>
            )}

            <div className={isEditing ? 'sm:col-span-2' : ''}>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Household Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Miller Family"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Address *</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 128 Evergreen Terrace"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
            {fieldErrors.address && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
              <input
                type="text"
                list="district-options"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Central"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              <datalist id="district-options">
                {DISTRICT_SUGGESTIONS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
              {fieldErrors.district && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.district}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Members</label>
              <input
                type="number"
                min={1}
                max={50}
                value={membersCount}
                onChange={(e) => setMembersCount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              {fieldErrors.membersCount && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.membersCount}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="family@example.com"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
            )}
          </div>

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
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Household'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
