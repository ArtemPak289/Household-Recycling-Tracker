export type MaterialCode =
  | 'PLASTIC'
  | 'GLASS'
  | 'METAL'
  | 'PAPER'
  | 'CARDBOARD'
  | 'ORGANIC'
  | 'TEXTILES'
  | 'ELECTRONICS';

export type EcoTierCode = 'SEEDLING' | 'SPROUT' | 'GUARDIAN' | 'CHAMPION';

export interface MaterialInfo {
  code: MaterialCode;
  displayName: string;
  pointsPerKg: number;
  co2SavedPerKg: number;
}

export interface HouseholdSummary {
  id: number;
  householdCode: string;
  name: string;
  address: string;
  district: string;
  membersCount: number;
  email: string | null;
  joinedDate: string;
  totalPointsEarned: number;
  pointsRedeemed: number;
  availablePoints: number;
  totalWeightKg: number;
  totalCo2SavedKg: number;
  eventsCount: number;
  tier: EcoTierCode;
  tierLabel: string;
  tierProgressPercent: number;
  nextTierPoints: number | null;
  pointsToNextTier: number;
}

export interface RecyclingEvent {
  id: number;
  householdId: number;
  householdCode: string;
  householdName: string;
  material: MaterialCode;
  materialDisplayName: string;
  weightKg: number;
  ecoPoints: number;
  co2SavedKg: number;
  eventDate: string;
  notes: string | null;
  createdAt: string;
}

export interface RewardItem {
  id: number;
  title: string;
  description: string;
  category: string;
  pointsCost: number;
  stock: number;
  badgeIcon: string;
  active: boolean;
}

export interface RewardRedemption {
  id: number;
  householdId: number;
  householdCode: string;
  householdName: string;
  rewardItemId: number;
  rewardTitle: string;
  rewardCategory: string;
  pointsSpent: number;
  voucherCode: string;
  redeemedAt: string;
}

export interface HouseholdDetail {
  household: HouseholdSummary;
  events: RecyclingEvent[];
  redemptions: RewardRedemption[];
}

export interface LeaderboardEntry {
  rank: number;
  id: number;
  householdCode: string;
  name: string;
  district: string;
  membersCount: number;
  totalWeightKg: number;
  totalPointsEarned: number;
  totalCo2SavedKg: number;
  eventsCount: number;
  tier: EcoTierCode;
  tierLabel: string;
}

export interface DistrictBreakdown {
  district: string;
  householdCount: number;
  totalWeightKg: number;
  totalPointsEarned: number;
  totalCo2SavedKg: number;
}

export interface MaterialBreakdown {
  material: MaterialCode;
  displayName: string;
  totalWeightKg: number;
  totalPoints: number;
  co2SavedKg: number;
  eventCount: number;
  sharePercent: number;
}

export interface MonthlyTrend {
  month: string;
  label: string;
  totalWeightKg: number;
  totalPoints: number;
  eventCount: number;
}

export interface CommunityReport {
  totalHouseholds: number;
  totalEvents: number;
  totalWeightKg: number;
  totalPointsEarned: number;
  totalPointsRedeemed: number;
  totalCo2SavedKg: number;
  monthlyGoalKg: number;
  currentMonthWeightKg: number;
  monthlyGoalProgressPercent: number;
  topHousehold: HouseholdSummary | null;
  leaderboard: LeaderboardEntry[];
  districts: string[];
  districtBreakdown: DistrictBreakdown[];
  materialBreakdown: MaterialBreakdown[];
  monthlyTrend: MonthlyTrend[];
}

export interface CreateHouseholdPayload {
  householdCode?: string;
  name: string;
  address: string;
  district?: string;
  membersCount?: number;
  email?: string;
  joinedDate?: string;
}

export interface UpdateHouseholdPayload {
  name: string;
  address: string;
  district: string;
  membersCount?: number;
  email?: string;
}

export interface CreateRecyclingEventPayload {
  householdId: number;
  material: MaterialCode;
  weightKg: number;
  eventDate?: string;
  notes?: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string> | null;
}
