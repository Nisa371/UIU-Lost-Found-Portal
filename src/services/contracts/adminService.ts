import type {
  ClaimDispute,
  Item,
  ModerateItemInput,
  PaginatedResponse,
  ResolveDisputeInput,
  StatisticsQueryParams,
  StatisticsReport,
} from '@/types';

export interface IAdminService {
  getPendingItems(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Item>>;
  moderateItem(itemId: string, input: ModerateItemInput): Promise<Item>;
  getDisputes(params?: { status?: 'OPEN' | 'RESOLVED' }): Promise<ClaimDispute[]>;
  getDisputeById(disputeId: string): Promise<ClaimDispute>;
  resolveDispute(
    disputeId: string,
    input: ResolveDisputeInput,
  ): Promise<ClaimDispute>;
  getStatistics(params?: StatisticsQueryParams): Promise<StatisticsReport>;
}
