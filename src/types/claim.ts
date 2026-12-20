import type { User } from '@/types/auth';
import type { ItemImage, ItemType } from '@/types/item';
import type { ClaimStatus } from '@/types/status';

export interface Claim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemType: ItemType;
  claimant: Pick<User, 'id' | 'fullName' | 'universityId' | 'department'>;
  verificationAnswer: string;
  identifyingDetails: string;
  proofImages: ItemImage[];
  status: ClaimStatus;
  reviewerNotes?: string;
  handoverConfirmedByClaimant: boolean;
  handoverConfirmedByReporter: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimDispute {
  id: string;
  itemId: string;
  itemTitle: string;
  raisedBy: Pick<User, 'id' | 'fullName'>;
  reason: string;
  competingClaims: Claim[];
  status: 'OPEN' | 'RESOLVED';
  resolution?: 'AWARD_CLAIM' | 'REJECT_ALL';
  winningClaimId?: string;
  adminNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface CreateClaimInput {
  verificationAnswer: string;
  identifyingDetails: string;
  proofImageIds?: string[];
}

export type ClaimReviewAction = 'APPROVE' | 'REJECT' | 'REQUEST_INFO';

export interface ReviewClaimInput {
  action: ClaimReviewAction;
  note: string;
}

export interface CreateDisputeInput {
  reason: string;
}

export interface ResolveDisputeInput {
  resolution: 'AWARD_CLAIM' | 'REJECT_ALL';
  winningClaimId?: string;
  adminNotes: string;
}

export interface ModerateItemInput {
  decision: 'APPROVE' | 'REJECT';
  reason?: string;
}
