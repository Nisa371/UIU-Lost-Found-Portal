import type { ClaimStatus, ItemStatus } from '@/types/status';

export type BadgeVariant =
  | 'neutral'
  | 'orange'
  | 'amber'
  | 'emerald'
  | 'blue'
  | 'rose'
  | 'slate';

export interface StatusMeta {
  label: string;
  variant: BadgeVariant;
  dotClass: string;
}

export const ITEM_STATUS_META: Record<ItemStatus, StatusMeta> = {
  PENDING_APPROVAL: {
    label: 'Pending Approval',
    variant: 'amber',
    dotClass: 'bg-amber-500',
  },
  APPROVED: {
    label: 'Approved',
    variant: 'emerald',
    dotClass: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Rejected',
    variant: 'rose',
    dotClass: 'bg-rose-500',
  },
  CLAIM_IN_PROGRESS: {
    label: 'Claim in Progress',
    variant: 'blue',
    dotClass: 'bg-blue-500',
  },
  DISPUTED: {
    label: 'Disputed',
    variant: 'rose',
    dotClass: 'bg-rose-600',
  },
  HANDOVER_PENDING: {
    label: 'Handover Pending',
    variant: 'orange',
    dotClass: 'bg-orange-500',
  },
  RESOLVED: {
    label: 'Resolved',
    variant: 'slate',
    dotClass: 'bg-slate-500',
  },
  ARCHIVED: {
    label: 'Archived',
    variant: 'neutral',
    dotClass: 'bg-slate-400',
  },
};

export const CLAIM_STATUS_META: Record<ClaimStatus, StatusMeta> = {
  SUBMITTED: {
    label: 'Submitted',
    variant: 'blue',
    dotClass: 'bg-blue-500',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    variant: 'amber',
    dotClass: 'bg-amber-500',
  },
  INFO_REQUESTED: {
    label: 'Info Requested',
    variant: 'orange',
    dotClass: 'bg-orange-500',
  },
  APPROVED: {
    label: 'Approved',
    variant: 'emerald',
    dotClass: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Rejected',
    variant: 'rose',
    dotClass: 'bg-rose-500',
  },
  DISPUTED: {
    label: 'Disputed',
    variant: 'rose',
    dotClass: 'bg-rose-600',
  },
  COMPLETED: {
    label: 'Completed',
    variant: 'slate',
    dotClass: 'bg-slate-500',
  },
  WITHDRAWN: {
    label: 'Withdrawn',
    variant: 'neutral',
    dotClass: 'bg-slate-400',
  },
};
