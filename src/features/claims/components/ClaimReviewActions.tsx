import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Textarea,
} from '@/components/ui';
import { useReviewClaim } from '@/features/claims/hooks/useClaimMutations';
import {
  reviewClaimSchema,
  type ReviewClaimFormValues,
} from '@/features/claims/schemas/claimSchemas';
import { useToast } from '@/hooks/useToast';
import { ApiError, type ClaimReviewAction } from '@/types';

export interface ClaimReviewActionsProps {
  claimId: string;
}

const ACTION_SUCCESS_MESSAGE: Record<ClaimReviewAction, string> = {
  APPROVE: 'Claim approved. You can now coordinate handover in chat.',
  REQUEST_INFO: 'Requested additional ownership proof from the claimant.',
  REJECT: 'Claim rejected.',
};

export function ClaimReviewActions({ claimId }: ClaimReviewActionsProps) {
  const { showToast } = useToast();
  const reviewMutation = useReviewClaim();
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<ClaimReviewAction | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ReviewClaimFormValues>({
    resolver: zodResolver(reviewClaimSchema),
    defaultValues: { note: '' },
  });
  const noteValue = useWatch({ control, name: 'note' }) ?? '';

  const submitWithAction = (action: ClaimReviewAction) =>
    handleSubmit(async (values) => {
      setActionError(null);
      setActiveAction(action);
      try {
        await reviewMutation.mutateAsync({
          claimId,
          input: { action, note: values.note },
        });
        showToast({
          title: 'Review recorded',
          message: ACTION_SUCCESS_MESSAGE[action],
          variant: action === 'REJECT' ? 'info' : 'success',
        });
        reset();
      } catch (error) {
        if (error instanceof ApiError) {
          setActionError(error.message);
        } else {
          setActionError('Unable to save your review. Please try again.');
        }
      } finally {
        setActiveAction(null);
      }
    })();

  return (
    <Card className="border-uiu-orange/30">
      <CardHeader>
        <CardTitle className="text-base">Review Verification Proof</CardTitle>
        <CardDescription>
          Compare the claimant&rsquo;s answers with the item before approving handover.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {actionError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        <Textarea
          label="Review Note"
          placeholder="Explain why the claim is approved, rejected, or what extra info is needed..."
          required
          showCount
          maxLength={500}
          value={noteValue}
          error={errors.note?.message}
          {...register('note')}
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Button
            variant="primary"
            onClick={() => void submitWithAction('APPROVE')}
            isLoading={reviewMutation.isPending && activeAction === 'APPROVE'}
            disabled={reviewMutation.isPending}
            leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          >
            Approve Claim
          </Button>
          <Button
            variant="outline"
            onClick={() => void submitWithAction('REQUEST_INFO')}
            isLoading={reviewMutation.isPending && activeAction === 'REQUEST_INFO'}
            disabled={reviewMutation.isPending}
            leftIcon={<HelpCircle className="h-4 w-4" aria-hidden="true" />}
          >
            Request More Info
          </Button>
          <Button
            variant="danger"
            onClick={() => void submitWithAction('REJECT')}
            isLoading={reviewMutation.isPending && activeAction === 'REJECT'}
            disabled={reviewMutation.isPending}
            leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
          >
            Reject Claim
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
