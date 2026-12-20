import { buildQueryString, httpRequest } from '@/services/api/httpClient';
import type { IClaimService } from '@/services/contracts';
import type {
  Claim,
  ClaimDispute,
  CreateClaimInput,
  CreateDisputeInput,
  ReviewClaimInput,
} from '@/types';

export const claimApiService: IClaimService = {
  createClaim(itemId: string, input: CreateClaimInput): Promise<Claim> {
    return httpRequest<Claim>(`/items/${encodeURIComponent(itemId)}/claims`, {
      method: 'POST',
      body: input,
    });
  },

  getMyClaims(role?: 'claimant' | 'reporter'): Promise<Claim[]> {
    const qs = buildQueryString(role ? { role } : undefined);
    return httpRequest<Claim[]>(`/claims/mine${qs}`);
  },

  getClaimsForItem(itemId: string): Promise<Claim[]> {
    return httpRequest<Claim[]>(`/items/${encodeURIComponent(itemId)}/claims`);
  },

  getClaimById(claimId: string): Promise<Claim> {
    return httpRequest<Claim>(`/claims/${encodeURIComponent(claimId)}`);
  },

  reviewClaim(claimId: string, input: ReviewClaimInput): Promise<Claim> {
    return httpRequest<Claim>(`/claims/${encodeURIComponent(claimId)}/review`, {
      method: 'PATCH',
      body: input,
    });
  },

  escalateDispute(
    claimId: string,
    input: CreateDisputeInput,
  ): Promise<ClaimDispute> {
    return httpRequest<ClaimDispute>(
      `/claims/${encodeURIComponent(claimId)}/dispute`,
      { method: 'POST', body: input },
    );
  },

  confirmHandover(claimId: string): Promise<Claim> {
    return httpRequest<Claim>(
      `/claims/${encodeURIComponent(claimId)}/confirm-handover`,
      { method: 'POST' },
    );
  },
};
