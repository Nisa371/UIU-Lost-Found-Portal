import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button, Modal, Textarea } from '@/components/ui';
import { useEscalateDispute } from '@/features/claims/hooks/useClaimMutations';
import {
  disputeSchema,
  type DisputeFormValues,
} from '@/features/claims/schemas/claimSchemas';
import { useToast } from '@/hooks/useToast';
import { ApiError } from '@/types';

export interface DisputeEscalateModalProps {
  open: boolean;
  onClose: () => void;
  claimId: string;
}

export function DisputeEscalateModal({
  open,
  onClose,
  claimId,
}: DisputeEscalateModalProps) {
  const { showToast } = useToast();
  const escalateMutation = useEscalateDispute();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<DisputeFormValues>({
    resolver: zodResolver(disputeSchema),
    defaultValues: { reason: '' },
  });
  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';

  const handleClose = () => {
    setSubmitError(null);
    reset();
    onClose();
  };

  const onSubmit = async (values: DisputeFormValues) => {
    setSubmitError(null);
    try {
      await escalateMutation.mutateAsync({
        claimId,
        input: values,
      });
      showToast({
        title: 'Dispute escalated',
        message: 'This claim has been sent to UIU Administrators for review.',
        variant: 'warning',
      });
      reset();
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('Unable to escalate dispute right now. Please try again.');
      }
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Escalate to Admin Dispute"
      description="Request an administrator to review competing claims or appeal a rejection."
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <Textarea
          label="Reason for Dispute"
          placeholder="Explain the evidence or why an administrator should review this claim..."
          required
          showCount
          maxLength={600}
          value={reasonValue}
          error={errors.reason?.message}
          {...register('reason')}
        />

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={escalateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={escalateMutation.isPending}
          >
            Escalate Dispute
          </Button>
        </div>
      </form>
    </Modal>
  );
}
