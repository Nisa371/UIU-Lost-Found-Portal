import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button, Modal, Textarea } from '@/components/ui';
import { useModerateItem } from '@/features/admin/hooks/useAdmin';
import {
  REJECTION_REASON_PRESETS,
  rejectPostSchema,
  type RejectPostFormValues,
} from '@/features/admin/schemas/adminSchemas';
import { useToast } from '@/hooks/useToast';
import { ApiError, type Item } from '@/types';

export interface RejectPostModalProps {
  item: Item | null;
  onClose: () => void;
}

export function RejectPostModal({ item, onClose }: RejectPostModalProps) {
  const { showToast } = useToast();
  const moderateMutation = useModerateItem();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<RejectPostFormValues>({
    resolver: zodResolver(rejectPostSchema),
    defaultValues: { reason: '' },
  });
  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';

  const handleClose = () => {
    setSubmitError(null);
    reset();
    onClose();
  };

  const onSubmit = async (values: RejectPostFormValues) => {
    if (!item) return;
    setSubmitError(null);
    try {
      await moderateMutation.mutateAsync({
        itemId: item.id,
        input: { decision: 'REJECT', reason: values.reason },
      });
      showToast({
        title: 'Posting rejected',
        message: `"${item.title}" has been rejected and the reporter can view your reason.`,
        variant: 'info',
      });
      reset();
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Could not reject this posting. Please try again.',
      );
    }
  };

  return (
    <Modal
      open={Boolean(item)}
      onClose={handleClose}
      title="Reject Item Posting"
      description={
        item
          ? `Provide a clear reason for rejecting "${item.title}".`
          : undefined
      }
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

        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">Quick reasons:</p>
          <div className="flex flex-wrap gap-1.5">
            {REJECTION_REASON_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  setValue('reason', preset, { shouldValidate: true })
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] text-slate-600 hover:border-uiu-orange hover:bg-uiu-orange-light hover:text-uiu-orange-hover transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <Textarea
          label="Rejection Reason"
          placeholder="Explain what needs to be updated before approval..."
          required
          showCount
          maxLength={400}
          value={reasonValue}
          error={errors.reason?.message}
          {...register('reason')}
        />

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={moderateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={moderateMutation.isPending}
          >
            Confirm Rejection
          </Button>
        </div>
      </form>
    </Modal>
  );
}
