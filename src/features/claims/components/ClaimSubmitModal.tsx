import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button, FileDropzone, Modal, Textarea } from '@/components/ui';
import { useSubmitClaim } from '@/features/claims/hooks/useClaimMutations';
import {
  createClaimSchema,
  type CreateClaimFormValues,
} from '@/features/claims/schemas/claimSchemas';
import { useToast } from '@/hooks/useToast';
import { ApiError, type Claim, type Item } from '@/types';

export interface ClaimSubmitModalProps {
  open: boolean;
  onClose: () => void;
  item: Item;
  onSuccess: (claim: Claim) => void;
}

export function ClaimSubmitModal({
  open,
  onClose,
  item,
  onSuccess,
}: ClaimSubmitModalProps) {
  const { showToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitClaim = useSubmitClaim();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateClaimFormValues>({
    resolver: zodResolver(createClaimSchema),
    defaultValues: {
      verificationAnswer: '',
      identifyingDetails: '',
    },
  });
  const verificationAnswerValue =
    useWatch({ control, name: 'verificationAnswer' }) ?? '';
  const identifyingDetailsValue =
    useWatch({ control, name: 'identifyingDetails' }) ?? '';

  const handleClose = () => {
    setSubmitError(null);
    setFiles([]);
    reset();
    onClose();
  };

  const onSubmit = async (values: CreateClaimFormValues) => {
    setSubmitError(null);
    try {
      const created = await submitClaim.mutateAsync({
        itemId: item.id,
        input: values,
        files,
      });
      if (created.status === 'DISPUTED') {
        showToast({
          title: 'Claim submitted — Admin dispute opened',
          message:
            'Multiple competing claims were detected for this item. An Administrator will review all claims side by side.',
          variant: 'info',
        });
      } else {
        showToast({
          title: 'Claim submitted',
          message: 'The reporter will review your verification details shortly.',
          variant: 'success',
        });
      }
      reset();
      setFiles([]);
      onClose();
      onSuccess(created);
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('Unable to submit your claim. Please try again.');
      }
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Submit Ownership Claim"
      description={`Provide private proof of ownership for "${item.title}".`}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {item.verificationPrompt && (
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-sm text-blue-950">
            <ShieldCheck
              className="h-4 w-4 shrink-0 mt-0.5 text-blue-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Verification Question</p>
              <p className="mt-0.5 text-blue-900">{item.verificationPrompt}</p>
            </div>
          </div>
        )}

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
          label="Verification Answer"
          placeholder="Answer the finder's question clearly and specifically..."
          required
          showCount
          maxLength={1000}
          value={verificationAnswerValue}
          error={errors.verificationAnswer?.message}
          {...register('verificationAnswer')}
        />

        <Textarea
          label="Additional Identifying Details"
          placeholder="Describe unique marks, serial numbers, scratches, contents, or purchase details..."
          required
          showCount
          maxLength={1000}
          value={identifyingDetailsValue}
          error={errors.identifyingDetails?.message}
          {...register('identifyingDetails')}
        />

        <FileDropzone
          label="Supporting Proof Images (Optional)"
          hint="Upload receipts, previous photos, or matching documents. JPG, PNG, or WebP (max 5 MB each, up to 3)."
          files={files}
          onChange={setFiles}
          maxFiles={3}
          disabled={submitClaim.isPending}
        />

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={submitClaim.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={submitClaim.isPending}>
            Submit Claim for Verification
          </Button>
        </div>
      </form>
    </Modal>
  );
}
