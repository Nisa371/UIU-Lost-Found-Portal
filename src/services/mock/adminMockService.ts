import type { IAdminService } from '@/services/contracts';
import {
  computeMockStatistics,
  getMockState,
  paginate,
  requireMockAdmin,
  simulateDelay,
  updateMockState,
} from '@/services/mock/mockDb';
import {
  ApiError,
  type ClaimDispute,
  type Item,
  type ModerateItemInput,
  type PaginatedResponse,
  type ResolveDisputeInput,
  type StatisticsQueryParams,
  type StatisticsReport,
} from '@/types';

export const adminMockService: IAdminService = {
  async getPendingItems(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Item>> {
    await simulateDelay();
    requireMockAdmin();
    const state = getMockState();
    const pending = state.items
      .filter((item) => item.status === 'PENDING_APPROVAL')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return paginate(pending, params?.page ?? 1, params?.limit ?? 12);
  },

  async moderateItem(itemId: string, input: ModerateItemInput): Promise<Item> {
    await simulateDelay();
    requireMockAdmin();
    if (input.decision === 'REJECT' && !input.reason?.trim()) {
      throw new ApiError(
        400,
        'REJECTION_REASON_REQUIRED',
        'A rejection reason is required when rejecting a posting.',
      );
    }

    let updated!: Item;
    updateMockState((state) => {
      const item = state.items.find((entry) => entry.id === itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item not found.');
      }

      if (input.decision === 'APPROVE') {
        item.status = 'APPROVED';
        item.rejectionReason = undefined;
      } else {
        item.status = 'REJECTED';
        item.rejectionReason = input.reason!.trim();
      }
      item.updatedAt = new Date().toISOString();
      updated = structuredClone(item);
    });

    return updated;
  },

  async getDisputes(params?: {
    status?: 'OPEN' | 'RESOLVED';
  }): Promise<ClaimDispute[]> {
    await simulateDelay();
    requireMockAdmin();
    const state = getMockState();
    return state.disputes
      .filter((d) => (!params?.status ? true : d.status === params.status))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getDisputeById(disputeId: string): Promise<ClaimDispute> {
    await simulateDelay();
    requireMockAdmin();
    const state = getMockState();
    const dispute = state.disputes.find((d) => d.id === disputeId);
    if (!dispute) {
      throw new ApiError(404, 'DISPUTE_NOT_FOUND', 'Dispute not found.');
    }
    return dispute;
  },

  async resolveDispute(
    disputeId: string,
    input: ResolveDisputeInput,
  ): Promise<ClaimDispute> {
    await simulateDelay();
    requireMockAdmin();
    if (!input.adminNotes.trim()) {
      throw new ApiError(
        400,
        'NOTES_REQUIRED',
        'Admin resolution notes are required.',
      );
    }
    if (input.resolution === 'AWARD_CLAIM' && !input.winningClaimId) {
      throw new ApiError(
        400,
        'WINNING_CLAIM_REQUIRED',
        'Please select a winning claim when awarding a dispute.',
      );
    }

    const now = new Date().toISOString();
    let updated!: ClaimDispute;

    updateMockState((state) => {
      const dispute = state.disputes.find((d) => d.id === disputeId);
      if (!dispute) {
        throw new ApiError(404, 'DISPUTE_NOT_FOUND', 'Dispute not found.');
      }
      const item = state.items.find((i) => i.id === dispute.itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Associated item not found.');
      }

      const itemClaims = state.claims.filter((c) => c.itemId === item.id);

      if (input.resolution === 'AWARD_CLAIM') {
        const winner = itemClaims.find((c) => c.id === input.winningClaimId);
        if (!winner) {
          throw new ApiError(
            404,
            'CLAIM_NOT_FOUND',
            'Selected winning claim was not found for this item.',
          );
        }
        for (const claim of itemClaims) {
          if (claim.id === winner.id) {
            claim.status = 'APPROVED';
            claim.reviewerNotes = input.adminNotes.trim();
          } else if (claim.status !== 'WITHDRAWN') {
            claim.status = 'REJECTED';
            claim.reviewerNotes = 'Dispute resolved in favor of another verified claimant.';
          }
          claim.updatedAt = now;
        }
        item.status = 'HANDOVER_PENDING';
        dispute.winningClaimId = winner.id;
      } else {
        for (const claim of itemClaims) {
          if (claim.status !== 'WITHDRAWN') {
            claim.status = 'REJECTED';
            claim.reviewerNotes = input.adminNotes.trim();
            claim.updatedAt = now;
          }
        }
        item.status = 'APPROVED';
        dispute.winningClaimId = undefined;
      }

      item.updatedAt = now;
      dispute.status = 'RESOLVED';
      dispute.resolution = input.resolution;
      dispute.adminNotes = input.adminNotes.trim();
      dispute.resolvedAt = now;
      dispute.competingClaims = itemClaims.map((c) => structuredClone(c));

      updated = structuredClone(dispute);
    });

    return updated;
  },

  async getStatistics(params?: StatisticsQueryParams): Promise<StatisticsReport> {
    await simulateDelay();
    requireMockAdmin();
    return computeMockStatistics(getMockState(), params);
  },
};
