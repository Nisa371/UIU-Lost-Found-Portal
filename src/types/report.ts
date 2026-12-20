import type { ItemStatus } from '@/types/status';

export interface StatisticsReport {
  dateRange: { from: string; to: string };
  summary: {
    totalReported: number;
    totalLost: number;
    totalFound: number;
    pendingApproval: number;
    resolvedCount: number;
    recoveryRatePercent: number;
    openDisputes: number;
    avgResolutionDays: number;
  };
  byCategory: Array<{
    categoryName: string;
    lost: number;
    found: number;
    resolved: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    lost: number;
    found: number;
    resolved: number;
  }>;
  byStatus: Array<{
    status: ItemStatus;
    count: number;
  }>;
}

export interface StatisticsQueryParams {
  dateFrom?: string;
  dateTo?: string;
  categoryId?: string;
}
