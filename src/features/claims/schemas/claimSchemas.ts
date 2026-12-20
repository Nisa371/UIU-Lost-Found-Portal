import { z } from 'zod';

export const createClaimSchema = z.object({
  verificationAnswer: z
    .string()
    .trim()
    .min(1, 'Verification answer is required.')
    .max(1000, 'Answer must be 1000 characters or fewer.'),
  identifyingDetails: z
    .string()
    .trim()
    .min(1, 'Identifying details are required.')
    .max(1000, 'Identifying details must be 1000 characters or fewer.'),
});

export const reviewClaimSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, 'Review note is required.')
    .max(500, 'Review note must be 500 characters or fewer.'),
});

export const disputeSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Dispute reason is required.')
    .max(600, 'Dispute reason must be 600 characters or fewer.'),
});

export type CreateClaimFormValues = z.infer<typeof createClaimSchema>;
export type ReviewClaimFormValues = z.infer<typeof reviewClaimSchema>;
export type DisputeFormValues = z.infer<typeof disputeSchema>;
