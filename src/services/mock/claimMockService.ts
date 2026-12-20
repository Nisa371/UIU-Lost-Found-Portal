import type { IClaimService } from '@/services/contracts';
import {
  getMockState,
  nextMockId,
  requireMockUser,
  simulateDelay,
  syncCompetingClaimsDispute,
  updateMockState,
} from '@/services/mock/mockDb';
import {
  ApiError,
  type Claim,
  type ClaimDispute,
  type CreateClaimInput,
  type CreateDisputeInput,
  type ItemImage,
  type ReviewClaimInput,
} from '@/types';

const ACTIVE_CLAIM_STATUSES = new Set([
  'SUBMITTED',
  'UNDER_REVIEW',
  'INFO_REQUESTED',
  'APPROVED',
  'DISPUTED',
]);

export const claimMockService: IClaimService = {
  async createClaim(itemId: string, input: CreateClaimInput): Promise<Claim> {
    await simulateDelay();
    const user = requireMockUser();
    const now = new Date().toISOString();
    let created!: Claim;

    updateMockState((state) => {
      const item = state.items.find((i) => i.id === itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item listing not found.');
      }
      if (item.reporter.id === user.id) {
        throw new ApiError(
          400,
          'SELF_CLAIM_NOT_ALLOWED',
          'You cannot submit a claim on your own posting.',
        );
      }
      if (user.role === 'ADMIN') {
        throw new ApiError(
          403,
          'ADMIN_CANNOT_CLAIM',
          'Administrators cannot submit ownership claims.',
        );
      }
      if (item.type !== 'FOUND') {
        throw new ApiError(
          400,
          'ONLY_FOUND_ITEMS_CLAIMABLE',
          'Only found items can be claimed. Message the reporter if you found a lost item.',
        );
      }
      if (
        item.status !== 'APPROVED' &&
        item.status !== 'CLAIM_IN_PROGRESS' &&
        item.status !== 'DISPUTED'
      ) {
        throw new ApiError(
          409,
          'ITEM_NOT_CLAIMABLE',
          'This item is not currently open for new claims.',
        );
      }

      const duplicate = state.claims.some(
        (c) =>
          c.itemId === itemId &&
          c.claimant.id === user.id &&
          ACTIVE_CLAIM_STATUSES.has(c.status),
      );
      if (duplicate) {
        throw new ApiError(
          409,
          'DUPLICATE_CLAIM',
          'You already have an active claim for this item.',
        );
      }

      const proofImages: ItemImage[] = (input.proofImageIds ?? [])
        .map((id) => state.uploadedImages[id])
        .filter((img): img is ItemImage => Boolean(img));
      for (const id of input.proofImageIds ?? []) {
        delete state.uploadedImages[id];
      }

      created = {
        id: nextMockId('clm'),
        itemId: item.id,
        itemTitle: item.title,
        itemType: item.type,
        claimant: {
          id: user.id,
          fullName: user.fullName,
          universityId: user.universityId,
          department: user.department,
        },
        verificationAnswer: input.verificationAnswer.trim(),
        identifyingDetails: input.identifyingDetails.trim(),
        proofImages,
        status: 'SUBMITTED',
        handoverConfirmedByClaimant: false,
        handoverConfirmedByReporter: false,
        createdAt: now,
        updatedAt: now,
      };

      state.claims.unshift(created);
      item.claimsCount += 1;
      item.status = item.status === 'DISPUTED' ? 'DISPUTED' : 'CLAIM_IN_PROGRESS';
      item.updatedAt = now;
      syncCompetingClaimsDispute(state, item, now);
    });

    return structuredClone(created);
  },

  async getMyClaims(role?: 'claimant' | 'reporter'): Promise<Claim[]> {
    await simulateDelay();
    const user = requireMockUser();
    const state = getMockState();

    const myItemIds = new Set(
      state.items.filter((i) => i.reporter.id === user.id).map((i) => i.id),
    );

    return state.claims
      .filter((claim) => {
        if (role === 'claimant') return claim.claimant.id === user.id;
        if (role === 'reporter') return myItemIds.has(claim.itemId);
        return claim.claimant.id === user.id || myItemIds.has(claim.itemId);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async getClaimsForItem(itemId: string): Promise<Claim[]> {
    await simulateDelay();
    const user = requireMockUser();
    const state = getMockState();
    const item = state.items.find((i) => i.id === itemId);
    if (!item) {
      throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item not found.');
    }
    if (item.reporter.id !== user.id && user.role !== 'ADMIN') {
      throw new ApiError(
        403,
        'FORBIDDEN',
        'Only the item reporter or an Admin can view all claims for this item.',
      );
    }
    return state.claims
      .filter((c) => c.itemId === itemId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getClaimById(claimId: string): Promise<Claim> {
    await simulateDelay();
    const user = requireMockUser();
    const state = getMockState();
    const claim = state.claims.find((c) => c.id === claimId);
    if (!claim) {
      throw new ApiError(404, 'CLAIM_NOT_FOUND', 'Claim not found.');
    }
    const item = state.items.find((i) => i.id === claim.itemId);
    const canAccess =
      claim.claimant.id === user.id ||
      item?.reporter.id === user.id ||
      user.role === 'ADMIN';
    if (!canAccess) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have access to this claim.');
    }
    return claim;
  },

  async reviewClaim(claimId: string, input: ReviewClaimInput): Promise<Claim> {
    await simulateDelay();
    const user = requireMockUser();
    const now = new Date().toISOString();
    let updated!: Claim;

    updateMockState((state) => {
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) {
        throw new ApiError(404, 'CLAIM_NOT_FOUND', 'Claim not found.');
      }
      const item = state.items.find((i) => i.id === claim.itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Associated item not found.');
      }
      if (item.reporter.id !== user.id && user.role !== 'ADMIN') {
        throw new ApiError(
          403,
          'FORBIDDEN',
          'Only the item reporter or an Admin can review this claim.',
        );
      }

      if (input.action === 'APPROVE') {
        claim.status = 'APPROVED';
        item.status = 'HANDOVER_PENDING';
      } else if (input.action === 'REQUEST_INFO') {
        claim.status = 'INFO_REQUESTED';
      } else if (input.action === 'REJECT') {
        claim.status = 'REJECTED';
        const hasOtherActive = state.claims.some(
          (c) =>
            c.itemId === item.id &&
            c.id !== claim.id &&
            ACTIVE_CLAIM_STATUSES.has(c.status),
        );
        if (!hasOtherActive) {
          item.status = 'APPROVED';
        }
      }

      claim.reviewerNotes = input.note.trim();
      claim.updatedAt = now;
      item.updatedAt = now;
      updated = structuredClone(claim);
    });

    return updated;
  },

  async escalateDispute(
    claimId: string,
    input: CreateDisputeInput,
  ): Promise<ClaimDispute> {
    await simulateDelay();
    const user = requireMockUser();
    const now = new Date().toISOString();
    let created!: ClaimDispute;

    updateMockState((state) => {
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) {
        throw new ApiError(404, 'CLAIM_NOT_FOUND', 'Claim not found.');
      }
      const item = state.items.find((i) => i.id === claim.itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Associated item not found.');
      }

      const canEscalate =
        claim.claimant.id === user.id ||
        item.reporter.id === user.id ||
        user.role === 'ADMIN';
      if (!canEscalate) {
        throw new ApiError(403, 'FORBIDDEN', 'You cannot escalate this claim.');
      }

      claim.status = 'DISPUTED';
      claim.updatedAt = now;
      item.status = 'DISPUTED';
      item.updatedAt = now;

      const existingOpen = state.disputes.find(
        (d) => d.itemId === item.id && d.status === 'OPEN',
      );
      if (existingOpen) {
        const alreadyIncluded = existingOpen.competingClaims.some(
          (c) => c.id === claim.id,
        );
        if (!alreadyIncluded) {
          existingOpen.competingClaims.push(structuredClone(claim));
        }
        created = structuredClone(existingOpen);
        return;
      }

      const competing = state.claims
        .filter((c) => c.itemId === item.id && c.status !== 'WITHDRAWN')
        .map((c) => {
          if (c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW') {
            c.status = 'DISPUTED';
            c.updatedAt = now;
          }
          return structuredClone(c);
        });

      created = {
        id: nextMockId('dsp'),
        itemId: item.id,
        itemTitle: item.title,
        raisedBy: { id: user.id, fullName: user.fullName },
        reason: input.reason.trim(),
        competingClaims: competing,
        status: 'OPEN',
        createdAt: now,
      };
      state.disputes.unshift(created);
    });

    return structuredClone(created);
  },

  async confirmHandover(claimId: string): Promise<Claim> {
    await simulateDelay();
    const user = requireMockUser();
    const now = new Date().toISOString();
    let updated!: Claim;

    updateMockState((state) => {
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) {
        throw new ApiError(404, 'CLAIM_NOT_FOUND', 'Claim not found.');
      }
      const item = state.items.find((i) => i.id === claim.itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Associated item not found.');
      }
      if (claim.status !== 'APPROVED') {
        throw new ApiError(
          409,
          'CLAIM_NOT_APPROVED',
          'Handover can only be confirmed after the claim is approved.',
        );
      }

      if (claim.claimant.id === user.id) {
        claim.handoverConfirmedByClaimant = true;
      } else if (item.reporter.id === user.id) {
        claim.handoverConfirmedByReporter = true;
      } else {
        throw new ApiError(
          403,
          'FORBIDDEN',
          'Only the claimant or reporter can confirm handover.',
        );
      }

      if (
        claim.handoverConfirmedByClaimant &&
        claim.handoverConfirmedByReporter
      ) {
        claim.status = 'COMPLETED';
        item.status = 'RESOLVED';
        item.updatedAt = now;
      }

      claim.updatedAt = now;
      updated = structuredClone(claim);
    });

    return updated;
  },
};
