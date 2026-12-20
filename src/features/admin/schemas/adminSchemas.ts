import { z } from 'zod';

export const REJECTION_REASON_PRESETS: readonly string[] = [
  'Description and campus location are too vague. Please add identifying details.',
  'Photo is blurry or does not clearly show the reported item.',
  'Duplicate posting of an existing Lost & Found listing.',
  'Verification question is missing or does not protect against false claims.',
] as const;

export const rejectPostSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Rejection reason is required.')
    .max(400, 'Rejection reason must be 400 characters or fewer.'),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required.')
    .max(60, 'Category name must be 60 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(200, 'Description must be 200 characters or fewer.'),
  isActive: z.boolean(),
});

export const resolveDisputeSchema = z
  .object({
    resolution: z.enum(['AWARD_CLAIM', 'REJECT_ALL']),
    winningClaimId: z.string().optional(),
    adminNotes: z
      .string()
      .trim()
      .min(1, 'Resolution notes are required.')
      .max(600, 'Resolution notes must be 600 characters or fewer.'),
  })
  .superRefine((data, ctx) => {
    if (data.resolution === 'AWARD_CLAIM' && !data.winningClaimId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['winningClaimId'],
        message: 'Please select a claim to approve.',
      });
    }
  });

export type RejectPostFormValues = z.infer<typeof rejectPostSchema>;
export type CategoryFormValues = z.infer<typeof categorySchema>;
export type ResolveDisputeFormValues = z.infer<typeof resolveDisputeSchema>;
