import { Award, Crown, Leaf, ShieldCheck, Sprout } from 'lucide-react';
import type { EcoTierCode, MaterialCode } from '../types';

export const MATERIAL_CHART_COLORS: Record<MaterialCode, string> = {
  PLASTIC: '#0ea5e9',
  GLASS: '#14b8a6',
  METAL: '#64748b',
  PAPER: '#f59e0b',
  CARDBOARD: '#d97706',
  ORGANIC: '#22c55e',
  TEXTILES: '#a855f7',
  ELECTRONICS: '#ef4444',
};

const MATERIAL_STYLES: Record<MaterialCode, string> = {
  PLASTIC: 'bg-sky-50 text-sky-700 border-sky-200',
  GLASS: 'bg-teal-50 text-teal-700 border-teal-200',
  METAL: 'bg-slate-100 text-slate-700 border-slate-300',
  PAPER: 'bg-amber-50 text-amber-700 border-amber-200',
  CARDBOARD: 'bg-orange-50 text-orange-700 border-orange-200',
  ORGANIC: 'bg-green-50 text-green-700 border-green-200',
  TEXTILES: 'bg-purple-50 text-purple-700 border-purple-200',
  ELECTRONICS: 'bg-rose-50 text-rose-700 border-rose-200',
};

const TIER_CONFIG: Record<
  EcoTierCode,
  { label: string; classes: string; icon: typeof Sprout }
> = {
  SEEDLING: {
    label: 'Seedling',
    classes: 'bg-lime-50 text-lime-700 border-lime-200',
    icon: Leaf,
  },
  SPROUT: {
    label: 'Green Sprout',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Sprout,
  },
  GUARDIAN: {
    label: 'Eco Guardian',
    classes: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: ShieldCheck,
  },
  CHAMPION: {
    label: 'Planet Champion',
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
    icon: Crown,
  },
};

export function MaterialBadge({
  material,
  label,
}: {
  material: MaterialCode;
  label?: string;
}) {
  const color = MATERIAL_CHART_COLORS[material] ?? '#10b981';
  const style = MATERIAL_STYLES[material] ?? 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label ?? material}
    </span>
  );
}

export function TierBadge({
  tier,
  label,
  size = 'sm',
}: {
  tier: EcoTierCode;
  label?: string;
  size?: 'sm' | 'md';
}) {
  const cfg = TIER_CONFIG[tier] ?? {
    label: label ?? tier,
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Award,
  };
  const Icon = cfg.icon;
  const sizing = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${cfg.classes} ${sizing}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label ?? cfg.label}
    </span>
  );
}
