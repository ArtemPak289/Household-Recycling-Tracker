import type {
  ApiErrorResponse,
  CommunityReport,
  CreateHouseholdPayload,
  CreateRecyclingEventPayload,
  HouseholdDetail,
  HouseholdSummary,
  MaterialInfo,
  RecyclingEvent,
  RewardItem,
  RewardRedemption,
  UpdateHouseholdPayload,
} from '../types';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string> | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors ?? undefined;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let payload: ApiErrorResponse | null = null;
    try {
      payload = (await response.json()) as ApiErrorResponse;
    } catch {
      // Fallback when response is not JSON
    }
    throw new ApiError(
      response.status,
      payload?.message || `Request failed with status ${response.status}`,
      payload?.fieldErrors
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export const api = {
  getMaterials: () => request<MaterialInfo[]>('/materials'),

  getHouseholds: (filters?: { search?: string; district?: string; sortBy?: string }) =>
    request<HouseholdSummary[]>(
      `/households${buildQuery({
        search: filters?.search,
        district: filters?.district,
        sortBy: filters?.sortBy,
      })}`
    ),

  getHouseholdDetail: (id: number) => request<HouseholdDetail>(`/households/${id}`),

  createHousehold: (payload: CreateHouseholdPayload) =>
    request<HouseholdSummary>('/households', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateHousehold: (id: number, payload: UpdateHouseholdPayload) =>
    request<HouseholdSummary>(`/households/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteHousehold: (id: number) =>
    request<void>(`/households/${id}`, {
      method: 'DELETE',
    }),

  getEvents: (filters?: {
    householdId?: number;
    material?: string;
    fromDate?: string;
    toDate?: string;
  }) =>
    request<RecyclingEvent[]>(
      `/events${buildQuery({
        householdId: filters?.householdId,
        material: filters?.material,
        fromDate: filters?.fromDate,
        toDate: filters?.toDate,
      })}`
    ),

  logEvent: (payload: CreateRecyclingEventPayload) =>
    request<RecyclingEvent>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteEvent: (id: number) =>
    request<void>(`/events/${id}`, {
      method: 'DELETE',
    }),

  getCommunityReport: () => request<CommunityReport>('/reports/summary'),

  getRewards: () => request<RewardItem[]>('/rewards'),

  getRedemptions: (householdId?: number) =>
    request<RewardRedemption[]>(`/rewards/redemptions${buildQuery({ householdId })}`),

  redeemReward: (rewardId: number, householdId: number) =>
    request<RewardRedemption>(`/rewards/${rewardId}/redeem`, {
      method: 'POST',
      body: JSON.stringify({ householdId }),
    }),

  getHouseholdsCsvUrl: () => `${API_BASE}/reports/export/households.csv`,
  getEventsCsvUrl: () => `${API_BASE}/reports/export/events.csv`,
};
