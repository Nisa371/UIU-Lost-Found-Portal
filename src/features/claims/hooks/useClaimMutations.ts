import { useMutation, useQueryClient } from '@tanstack/react-query';
import { claimService, uploadService } from '@/services';
import type {
  CreateClaimInput,
  CreateDisputeInput,
  ReviewClaimInput,
} from '@/types';

export interface SubmitClaimVariables {
  itemId: string;
  input: Omit<CreateClaimInput, 'proofImageIds'>;
  files: File[];
}

export function useSubmitClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ itemId, input, files }: SubmitClaimVariables) => {
      const uploaded = await Promise.all(
        files.map((file) => uploadService.uploadImage(file, 'claim_proof')),
      );
      const proofImageIds = uploaded.map((img) => img.id);

      return claimService.createClaim(itemId, {
        ...input,
        proofImageIds: proofImageIds.length > 0 ? proofImageIds : undefined,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useReviewClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      claimId,
      input,
    }: {
      claimId: string;
      input: ReviewClaimInput;
    }) => claimService.reviewClaim(claimId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useEscalateDispute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      claimId,
      input,
    }: {
      claimId: string;
      input: CreateDisputeInput;
    }) => claimService.escalateDispute(claimId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useConfirmHandover() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (claimId: string) => claimService.confirmHandover(claimId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}
