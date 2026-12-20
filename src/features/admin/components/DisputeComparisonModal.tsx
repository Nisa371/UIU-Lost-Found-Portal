import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Scale, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { StatusBadge } from '@/components/feedback';
import { Button, Modal, Textarea } from '@/components/ui';
import { useResolveDispute } from '@/features/admin/hooks/useAdmin';
import {
  resolveDisputeSchema,
  type ResolveDisputeFormValues,
} from '@/features/admin/schemas/adminSchemas';
import { useToast } from '@/hooks/useToast';
import { ApiError, type ClaimDispute } from '@/types';
import { cn } from '@/utils/cn';

export interface DisputeComparisonModalProps {
  dispute: ClaimDispute | null;
  onClose: () => void;
}

export function DisputeComparisonModal({
  dispute,
  onClose,
}: DisputeComparisonModalProps) {
  const { showToast } = useToast();
  const resolveMutation = useResolveDispute();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ResolveDisputeFormValues>({
    resolver: zodResolver(resolveDisputeSchema),
    defaultValues: {
      resolution: 'AWARD_CLAIM',
      winningClaimId: '',
      adminNotes: '',
    },
  });

  const resolution = useWatch({ control, name: 'resolution' }) ?? 'AWARD_CLAIM';
  const winningClaimId = useWatch({ control, name: 'winningClaimId' }) ?? '';
  const adminNotesValue = useWatch({ control, name: 'adminNotes' }) ?? '';

  useEffect(() => {
    if (dispute) {
      reset({
        resolution: dispute.competingClaims.length > 0 ? 'AWARD_CLAIM' : 'REJECT_ALL',
        winningClaimId: '',
        adminNotes: '',
      });
    }
  }, [dispute, reset]);

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const onSubmit = async (values: ResolveDisputeFormValues) => {
    if (!dispute) return;
    setSubmitError(null);
    try {
      await resolveMutation.mutateAsync({
        disputeId: dispute.id,
        input: {
          resolution: values.resolution,
          winningClaimId:
            values.resolution === 'AWARD_CLAIM'
              ? values.winningClaimId
              : undefined,
          adminNotes: values.adminNotes,
        },
      });
      showToast({
        title: 'Dispute resolved',
        message:
          values.resolution === 'AWARD_CLAIM'
            ? 'Selected claim approved and moved to Handover Pending.'
            : 'All competing claims rejected; item reopened for verification.',
        variant: 'success',
      });
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Could not resolve this dispute. Please try again.',
      );
    }
  };

  return (
    <Modal
      open={Boolean(dispute)}
      onClose={handleClose}
      title={dispute ? `Resolve Dispute: ${dispute.itemTitle}` : 'Resolve Dispute'}
      description={
        dispute
          ? `Raised by ${dispute.raisedBy.fullName} \u2022 ${dispute.reason}`
          : undefined
      }
      size="xl"
    >
      {dispute && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Resolution mode selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setValue('resolution', 'AWARD_CLAIM', { shouldValidate: true })
              }
              className={cn(
                'flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-medium transition-colors cursor-pointer',
                resolution === 'AWARD_CLAIM'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500'
                  : 'border-slate-200 bg-white text-uiu-slate hover:bg-slate-50',
              )}
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Approve Selected Claim</p>
                <p className="text-xs font-normal opacity-80">
                  Approve one claimant and reject the others
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setValue('resolution', 'REJECT_ALL', { shouldValidate: true });
                setValue('winningClaimId', '');
              }}
              className={cn(
                'flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-medium transition-colors cursor-pointer',
                resolution === 'REJECT_ALL'
                  ? 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500'
                  : 'border-slate-200 bg-white text-uiu-slate hover:bg-slate-50',
              )}
            >
              <XCircle className="h-4 w-4 text-rose-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Reject All Claims</p>
                <p className="text-xs font-normal opacity-80">
                  Reopen the item for valid ownership claims
                </p>
              </div>
            </button>
          </div>

          {/* Side-by-side competing claims */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              Competing Claims ({dispute.competingClaims.length})
            </h4>

            {dispute.competingClaims.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                No competing claims attached to this dispute record.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dispute.competingClaims.map((claim) => {
                  const isSelected = winningClaimId === claim.id;
                  return (
                    <label
                      key={claim.id}
                      className={cn(
                        'block rounded-xl border p-4 space-y-3 transition-all',
                        resolution === 'AWARD_CLAIM'
                          ? 'cursor-pointer hover:border-emerald-400'
                          : 'opacity-80',
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500'
                          : 'border-slate-200 bg-white',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {resolution === 'AWARD_CLAIM' && (
                            <input
                              type="radio"
                              value={claim.id}
                              checked={isSelected}
                              onChange={() =>
                                setValue('winningClaimId', claim.id, {
                                  shouldValidate: true,
                                })
                              }
                              className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-600"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-sm text-uiu-navy">
                              {claim.claimant.fullName}
                            </p>
                            <p className="text-xs text-slate-500">
                              ID: {claim.claimant.universityId}
                              {claim.claimant.department
                                ? ` \u2022 ${claim.claimant.department}`
                                : ''}
                            </p>
                          </div>
                        </div>
                        <StatusBadge kind="claim" status={claim.status} size="sm" />
                      </div>

                      <div className="space-y-2 text-xs">
                        <div>
                          <p className="font-semibold text-slate-500 uppercase tracking-wide">
                            Verification Answer
                          </p>
                          <p className="mt-0.5 text-uiu-navy leading-relaxed">
                            {claim.verificationAnswer}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-500 uppercase tracking-wide">
                            Identifying Details
                          </p>
                          <p className="mt-0.5 text-uiu-slate leading-relaxed">
                            {claim.identifyingDetails}
                          </p>
                        </div>
                        {claim.proofImages.length > 0 && (
                          <div className="flex gap-2 pt-1">
                            {claim.proofImages.map((img) => (
                              <img
                                key={img.id}
                                src={img.thumbnailUrl ?? img.url}
                                alt={img.altText ?? 'Claim proof'}
                                className="h-14 w-20 rounded-lg border border-slate-200 object-cover"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {errors.winningClaimId?.message && (
              <p className="text-xs text-rose-600" role="alert">
                {errors.winningClaimId.message}
              </p>
            )}
          </div>

          <Textarea
            label="Admin Resolution Notes"
            placeholder="Record the evidence and justification for this final decision..."
            required
            showCount
            maxLength={600}
            value={adminNotesValue}
            error={errors.adminNotes?.message}
            {...register('adminNotes')}
          />

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={resolveMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={resolution === 'REJECT_ALL' ? 'danger' : 'primary'}
              isLoading={resolveMutation.isPending}
            >
              Issue Binding Resolution
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
