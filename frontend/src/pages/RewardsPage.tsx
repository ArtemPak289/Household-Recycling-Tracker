import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bike,
  Check,
  Coffee,
  Copy,
  Gift,
  Leaf,
  ShoppingBag,
  Ticket,
  Trees,
  Wallet,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { HouseholdSummary, RewardItem, RewardRedemption } from '../types';
import { TierBadge } from '../components/EcoBadges';

const REWARD_ICONS: Record<string, typeof Gift> = {
  coffee: Coffee,
  bag: ShoppingBag,
  tree: Trees,
  bike: Bike,
  ticket: Ticket,
  leaf: Leaf,
};

interface RewardsPageProps {
  refreshVersion: number;
  onDataChanged: () => void;
}

export function RewardsPage({ refreshVersion, onDataChanged }: RewardsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialHouseholdParam = searchParams.get('householdId');

  const [households, setHouseholds] = useState<HouseholdSummary[]>([]);
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string>(
    initialHouseholdParam ?? ''
  );

  const [loading, setLoading] = useState(true);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastVoucher, setLastVoucher] = useState<RewardRedemption | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [hhList, rewardList, redemptionList] = await Promise.all([
        api.getHouseholds({ sortBy: 'points' }),
        api.getRewards(),
        api.getRedemptions(),
      ]);
      setHouseholds(hhList);
      setRewards(rewardList);
      setRedemptions(redemptionList);
      setSelectedHouseholdId((prev) => {
        if (prev && hhList.some((h) => String(h.id) === prev)) return prev;
        return hhList.length > 0 ? String(hhList[0].id) : '';
      });
    } catch {
      setError('Failed to load rewards catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, refreshVersion]);

  const activeHousehold = useMemo(
    () => households.find((h) => String(h.id) === selectedHouseholdId) ?? null,
    [households, selectedHouseholdId]
  );

  const handleSelectHousehold = (value: string) => {
    setSelectedHouseholdId(value);
    if (value) {
      setSearchParams({ householdId: value });
    } else {
      setSearchParams({});
    }
  };

  const handleRedeem = async (reward: RewardItem) => {
    if (!activeHousehold) {
      setError('Please select a household before redeeming a reward.');
      return;
    }
    setRedeemingId(reward.id);
    setError(null);
    try {
      const redemption = await api.redeemReward(reward.id, activeHousehold.id);
      setLastVoucher(redemption);
      onDataChanged();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) await loadData();
      setError(
        err instanceof ApiError ? err.message : 'Unable to complete reward redemption.'
      );
    } finally {
      setRedeemingId(null);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  if (loading && rewards.length === 0) {
    return <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Eco Rewards Store</h1>
          <p className="mt-1 text-sm text-slate-500">
            Turn your household&apos;s available EcoPoints into local sustainability perks.
          </p>
        </div>

        {/* Household Balance Selector */}
        {households.length > 0 && (
          <div className="flex flex-col gap-2 rounded-2xl border border-emerald-200 bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:gap-4">
            <select
              value={selectedHouseholdId}
              onChange={(e) => handleSelectHousehold(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:border-emerald-500 focus:bg-white"
            >
              {households.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.householdCode})
                </option>
              ))}
            </select>

            {activeHousehold && (
              <div className="flex items-center gap-3 px-1">
                <div className="flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                    {Number(activeHousehold.availablePoints).toFixed(0)} pts
                  </span>
                </div>
                <TierBadge tier={activeHousehold.tier} label={activeHousehold.tierLabel} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Instant Voucher Confirmation */}
      {lastVoucher && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Reward Redeemed!
            </div>
            <div className="mt-0.5 text-base font-bold text-slate-900">
              {lastVoucher.rewardTitle} for {lastVoucher.householdName}
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              {Number(lastVoucher.pointsSpent).toFixed(0)} EcoPoints deducted
            </div>
          </div>
          <div className="flex items-center gap-2">
            <code className="rounded-xl border border-dashed border-emerald-400 bg-white px-4 py-2 font-mono text-sm font-bold tracking-wider text-emerald-800">
              {lastVoucher.voucherCode}
            </code>
            <button
              type="button"
              onClick={() => void handleCopy(lastVoucher.voucherCode)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              {copiedCode === lastVoucher.voucherCode ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rewards.map((reward) => {
          const Icon = REWARD_ICONS[reward.badgeIcon] ?? Gift;
          const cost = Number(reward.pointsCost);
          const available = activeHousehold ? Number(activeHousehold.availablePoints) : 0;
          const canAfford = activeHousehold !== null && available >= cost;
          const outOfStock = reward.stock <= 0;

          return (
            <div
              key={reward.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {reward.category}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{reward.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {reward.description}
                </p>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-base font-extrabold text-emerald-700 tabular-nums">
                    {cost.toFixed(0)} pts
                  </span>
                  <span
                    className={`font-medium tabular-nums ${
                      outOfStock ? 'text-rose-600' : 'text-slate-500'
                    }`}
                  >
                    {outOfStock ? 'Out of stock' : `${reward.stock} left`}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!canAfford || outOfStock || redeemingId !== null}
                  onClick={() => void handleRedeem(reward)}
                  className={`w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    canAfford && !outOfStock
                      ? 'cursor-pointer bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                  }`}
                >
                  {redeemingId === reward.id
                    ? 'Redeeming...'
                    : outOfStock
                      ? 'Out of Stock'
                      : !activeHousehold
                        ? 'Select a Household'
                        : !canAfford
                          ? `Need ${(cost - available).toFixed(0)} more pts`
                          : 'Redeem Reward'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Redemptions Feed */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">Recent Community Redemptions</h2>
        {redemptions.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No rewards have been redeemed yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {redemptions.map((r) => (
              <div
                key={r.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="font-semibold text-slate-900">{r.householdName}</span>
                  <span className="mx-1.5 text-slate-400">redeemed</span>
                  <span className="font-medium text-emerald-700">{r.rewardTitle}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    {new Date(r.redeemedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <code className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                    {r.voucherCode}
                  </code>
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    -{Number(r.pointsSpent).toFixed(0)} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
