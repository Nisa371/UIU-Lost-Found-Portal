import type {
  Claim,
  ClaimDispute,
  CreateClaimInput,
  CreateDisputeInput,
  ReviewClaimInput,
} from '@/types';

export interface IClaimService {
  createClaim(itemId: string, input: CreateClaimInput): Promise<Claim>;
  getMyClaims(role?: 'claimant' | 'reporter'): Promise<Claim[]>;
  getClaimsForItem(itemId: string): Promise<Claim[]>;
  getClaimById(claimId: string): Promise<Claim>;
  reviewClaim(claimId: string, input: ReviewClaimInput): Promise<Claim>;
  escalateDispute(
    claimId: string,
    input: CreateDisputeInput,
  ): Promise<ClaimDispute>;
  confirmHandover(claimId: string): Promise<Claim>;
}
