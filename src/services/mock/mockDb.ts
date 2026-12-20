import {
  createInitialMockState,
  type MockDbState,
} from '@/services/mock/seedData';
import type {
  ClaimDispute,
  Item,
  ItemStatus,
  PaginatedResponse,
  PublicFoundItem,
  StatisticsQueryParams,
  StatisticsReport,
  User,
  UserRole,
} from '@/types';
import { ApiError } from '@/types';

const STORAGE_KEY = 'uiu_lnf_mock_db_v1';

const COMPETING_ACTIVE_CLAIM_STATUSES = new Set([
  'SUBMITTED',
  'UNDER_REVIEW',
  'INFO_REQUESTED',
  'DISPUTED',
]);

let memoryState: MockDbState | null = null;
let mockLatencyMs = 180;
let idCounter = 1000;

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readState(): MockDbState {
  if (memoryState) return memoryState;

  if (canUseStorage()) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockDbState;
        if (parsed && Array.isArray(parsed.items) && Array.isArray(parsed.users)) {
          if (reconcileCompetingClaimDisputes(parsed)) {
            persistState(parsed);
          } else {
            memoryState = parsed;
          }
          return memoryState!;
        }
      }
    } catch {
      // Corrupt storage falls back to initial seed
    }
  }

  memoryState = createInitialMockState();
  persistState(memoryState);
  return memoryState;
}

function persistState(state: MockDbState): void {
  memoryState = state;
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues; memory state stays valid
  }
}

export function setMockLatencyMs(ms: number): void {
  mockLatencyMs = Math.max(0, ms);
}

export async function simulateDelay(): Promise<void> {
  if (mockLatencyMs <= 0) return;
  await new Promise<void>((resolve) => {
    setTimeout(resolve, mockLatencyMs);
  });
}

export function nextMockId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now()}_${idCounter}`;
}

export function syncCompetingClaimsDispute(
  state: MockDbState,
  item: Item,
  now: string,
): boolean {
  if (item.type !== 'FOUND') return false;
  if (
    item.status !== 'APPROVED' &&
    item.status !== 'CLAIM_IN_PROGRESS' &&
    item.status !== 'DISPUTED'
  ) {
    return false;
  }

  const activeClaims = state.claims.filter(
    (c) => c.itemId === item.id && COMPETING_ACTIVE_CLAIM_STATUSES.has(c.status),
  );
  if (activeClaims.length < 2) return false;

  let changed = false;

  for (const claim of activeClaims) {
    if (claim.status !== 'DISPUTED') {
      claim.status = 'DISPUTED';
      claim.updatedAt = now;
      changed = true;
    }
  }

  if (item.status !== 'DISPUTED') {
    item.status = 'DISPUTED';
    item.updatedAt = now;
    changed = true;
  }

  const existingOpen = state.disputes.find(
    (d) => d.itemId === item.id && d.status === 'OPEN',
  );
  if (existingOpen) {
    const existingIds = existingOpen.competingClaims
      .map((c) => `${c.id}:${c.status}`)
      .join('|');
    const nextIds = activeClaims.map((c) => `${c.id}:${c.status}`).join('|');
    if (existingIds !== nextIds) {
      existingOpen.competingClaims = activeClaims.map((c) =>
        structuredClone(c),
      );
      changed = true;
    }
  } else {
    const dispute: ClaimDispute = {
      id: nextMockId('dsp'),
      itemId: item.id,
      itemTitle: item.title,
      raisedBy: { id: 'system', fullName: 'Automatic Dispute Detection' },
      reason:
        'Multiple users submitted competing ownership claims for this item. Escalated automatically for Admin verification.',
      competingClaims: activeClaims.map((c) => structuredClone(c)),
      status: 'OPEN',
      createdAt: now,
    };
    state.disputes.unshift(dispute);
    changed = true;
  }

  return changed;
}

function reconcileCompetingClaimDisputes(state: MockDbState): boolean {
  const now = new Date().toISOString();
  let anyChanged = false;
  for (const item of state.items) {
    if (syncCompetingClaimsDispute(state, item, now)) {
      anyChanged = true;
    }
  }
  return anyChanged;
}

export function getMockState(): MockDbState {
  return structuredClone(readState());
}

export function updateMockState(updater: (state: MockDbState) => void): MockDbState {
  const draft = structuredClone(readState());
  updater(draft);
  persistState(draft);
  return draft;
}

export function resetMockDb(): void {
  const fresh = createInitialMockState();
  persistState(fresh);
}

export function getMockCurrentUser(): User | null {
  const state = readState();
  if (!state.currentUserId) return null;
  const user = state.users.find((u) => u.id === state.currentUserId);
  return user ? structuredClone(user) : null;
}

export function requireMockUser(): User {
  const user = getMockCurrentUser();
  if (!user) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
  }
  return user;
}

export function requireMockAdmin(): User {
  const user = requireMockUser();
  if (user.role !== 'ADMIN') {
    throw new ApiError(403, 'FORBIDDEN', 'Admin privileges are required.');
  }
  return user;
}

export function setMockCurrentUser(userId: string | null): User | null {
  let selected: User | null = null;
  updateMockState((state) => {
    if (userId === null) {
      state.currentUserId = null;
      return;
    }
    const found = state.users.find((u) => u.id === userId);
    if (!found) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'Mock user not found.');
    }
    state.currentUserId = found.id;
    selected = structuredClone(found);
  });
  return selected;
}

export function switchMockRole(role: UserRole): User | null {
  if (role === 'GUEST') {
    return setMockCurrentUser(null);
  }
  const state = readState();
  const target = state.users.find((u) => u.role === role);
  return setMockCurrentUser(target ? target.id : null);
}

/**
 * Strict non-sensitive projection for Guests.
 * Intentionally omits reporter, verificationPrompt, rejectionReason, claimsCount.
 */
export function toPublicFoundItem(item: Item): PublicFoundItem {
  return {
    id: item.id,
    title: item.title,
    category: { id: item.categoryId, name: item.categoryName },
    generalLocation: item.location,
    dateFound: item.dateOccurred,
    summary: item.description,
    thumbnailUrl: item.images[0]?.thumbnailUrl ?? item.images[0]?.url,
    status: item.status === 'CLAIM_IN_PROGRESS' ? 'CLAIM_IN_PROGRESS' : 'APPROVED',
  };
}

export function paginate<T>(
  items: T[],
  page = 1,
  limit = 12,
): PaginatedResponse<T> {
  const safeLimit = Math.max(1, limit);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeLimit;
  return {
    data: items.slice(start, start + safeLimit),
    meta: {
      page: safePage,
      limit: safeLimit,
      totalItems,
      totalPages,
    },
  };
}

export function computeMockStatistics(
  state: MockDbState,
  params?: StatisticsQueryParams,
): StatisticsReport {
  const filtered = state.items.filter((item) => {
    if (params?.categoryId && item.categoryId !== params.categoryId) {
      return false;
    }
    if (params?.dateFrom && item.dateOccurred < params.dateFrom) {
      return false;
    }
    if (params?.dateTo && item.dateOccurred > params.dateTo) {
      return false;
    }
    return true;
  });

  const totalReported = filtered.length;
  const totalLost = filtered.filter((i) => i.type === 'LOST').length;
  const totalFound = filtered.filter((i) => i.type === 'FOUND').length;
  const pendingApproval = filtered.filter(
    (i) => i.status === 'PENDING_APPROVAL',
  ).length;
  const resolvedItems = filtered.filter((i) => i.status === 'RESOLVED');
  const resolvedCount = resolvedItems.length;
  const openDisputes = state.disputes.filter((d) => d.status === 'OPEN').length;

  const avgResolutionDays =
    resolvedItems.length === 0
      ? 0
      : Number(
          (
            resolvedItems.reduce((sum, item) => {
              const diffMs =
                new Date(item.updatedAt).getTime() -
                new Date(item.createdAt).getTime();
              return sum + Math.max(1, diffMs / (1000 * 60 * 60 * 24));
            }, 0) / resolvedItems.length
          ).toFixed(1),
        );

  const recoveryRatePercent =
    totalReported === 0
      ? 0
      : Number(((resolvedCount / totalReported) * 100).toFixed(1));

  const categoryMap = new Map<
    string,
    { categoryName: string; lost: number; found: number; resolved: number }
  >();
  for (const item of filtered) {
    const entry = categoryMap.get(item.categoryName) ?? {
      categoryName: item.categoryName,
      lost: 0,
      found: 0,
      resolved: 0,
    };
    if (item.type === 'LOST') entry.lost += 1;
    if (item.type === 'FOUND') entry.found += 1;
    if (item.status === 'RESOLVED') entry.resolved += 1;
    categoryMap.set(item.categoryName, entry);
  }

  const monthMap = new Map<
    string,
    { month: string; lost: number; found: number; resolved: number }
  >();
  for (const item of filtered) {
    const month = item.dateOccurred.slice(0, 7);
    const entry = monthMap.get(month) ?? { month, lost: 0, found: 0, resolved: 0 };
    if (item.type === 'LOST') entry.lost += 1;
    if (item.type === 'FOUND') entry.found += 1;
    if (item.status === 'RESOLVED') entry.resolved += 1;
    monthMap.set(month, entry);
  }

  const statusMap = new Map<ItemStatus, number>();
  for (const item of filtered) {
    statusMap.set(item.status, (statusMap.get(item.status) ?? 0) + 1);
  }

  return {
    dateRange: {
      from: params?.dateFrom ?? '2026-01-01',
      to: params?.dateTo ?? '2026-12-31',
    },
    summary: {
      totalReported,
      totalLost,
      totalFound,
      pendingApproval,
      resolvedCount,
      recoveryRatePercent,
      openDisputes,
      avgResolutionDays,
    },
    byCategory: Array.from(categoryMap.values()).sort((a, b) =>
      a.categoryName.localeCompare(b.categoryName),
    ),
    monthlyTrend: Array.from(monthMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month),
    ),
    byStatus: Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    })),
  };
}
