export const ITEM_STATUSES = [
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'CLAIM_IN_PROGRESS',
  'DISPUTED',
  'HANDOVER_PENDING',
  'RESOLVED',
  'ARCHIVED',
] as const;

export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const CLAIM_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'INFO_REQUESTED',
  'APPROVED',
  'REJECTED',
  'DISPUTED',
  'COMPLETED',
  'WITHDRAWN',
] as const;

export type ClaimStatus = (typeof CLAIM_STATUSES)[number];
