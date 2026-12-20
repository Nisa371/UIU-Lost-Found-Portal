import { buildQueryString, httpRequest } from '@/services/api/httpClient';
import type { IAdminService } from '@/services/contracts';
import type {
  ClaimDispute,
  Item,
  ModerateItemInput,
  PaginatedResponse,
  ResolveDisputeInput,
  StatisticsQueryParams,
  StatisticsReport,
} from '@/types';

export const adminApiService: IAdminService = {
  getPendingItems(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Item>> {
    const qs = buildQueryString(params ? { ...params } : undefined);
    return httpRequest<PaginatedResponse<Item>>(`/admin/items/pending${qs}`);
  },

  moderateItem(itemId: string, input: ModerateItemInput): Promise<Item> {
    return httpRequest<Item>(
      `/admin/items/${encodeURIComponent(itemId)}/moderate`,
      { method: 'PATCH', body: input },
    );
  },

  getDisputes(params?: { status?: 'OPEN' | 'RESOLVED' }): Promise<ClaimDispute[]> {
    const qs = buildQueryString(params ? { ...params } : undefined);
    return httpRequest<ClaimDispute[]>(`/admin/disputes${qs}`);
  },

  getDisputeById(disputeId: string): Promise<ClaimDispute> {
    return httpRequest<ClaimDispute>(
      `/admin/disputes/${encodeURIComponent(disputeId)}`,
    );
  },

  resolveDispute(
    disputeId: string,
    input: ResolveDisputeInput,
  ): Promise<ClaimDispute> {
    return httpRequest<ClaimDispute>(
      `/admin/disputes/${encodeURIComponent(disputeId)}/resolve`,
      { method: 'PATCH', body: input },
    );
  },

  getStatistics(params?: StatisticsQueryParams): Promise<StatisticsReport> {
    const qs = buildQueryString(params ? { ...params } : undefined);
    return httpRequest<StatisticsReport>(`/admin/reports/statistics${qs}`);
  },
};
