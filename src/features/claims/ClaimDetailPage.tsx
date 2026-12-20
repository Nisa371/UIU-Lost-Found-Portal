import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeft, ExternalLink, Scale } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { ClaimReviewActions } from '@/features/claims/components/ClaimReviewActions';
import { ClaimVerificationCard } from '@/features/claims/components/ClaimVerificationCard';
import { DisputeEscalateModal } from '@/features/claims/components/DisputeEscalateModal';
import { HandoverConfirmCard } from '@/features/claims/components/HandoverConfirmCard';
import { useAuth } from '@/hooks/useAuth';
import { claimService, itemService } from '@/services';

const REVIEWABLE_STATUSES = new Set([
  'SUBMITTED',
  'UNDER_REVIEW',
  'INFO_REQUESTED',
]);

const DISPUTABLE_STATUSES = new Set([
  'SUBMITTED',
  'UNDER_REVIEW',
  'INFO_REQUESTED',
  'REJECTED',
]);

export function ClaimDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);

  const claimQuery = useQuery({
    queryKey: ['claims', 'detail', id],
    queryFn: () => claimService.getClaimById(id!),
    enabled: Boolean(id),
  });

  const claim = claimQuery.data;

  const itemQuery = useQuery({
    queryKey: ['items', 'detail', claim?.itemId],
    queryFn: () => itemService.getItemById(claim!.itemId),
    enabled: Boolean(claim?.itemId),
  });

  const item = itemQuery.data;
  const isAdmin = user?.role === 'ADMIN';
  const isReporter = item?.isOwner ?? false;
  const canReview = Boolean(
    claim && (isReporter || isAdmin) && REVIEWABLE_STATUSES.has(claim.status),
  );
  const canEscalateDispute = Boolean(
    claim &&
      DISPUTABLE_STATUSES.has(claim.status) &&
      (user?.id === claim.claimant.id || isReporter),
  );
  const showHandover = Boolean(
    claim && (claim.status === 'APPROVED' || claim.status === 'COMPLETED'),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/portal/my-claims"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-uiu-navy"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to My Claims
      </Link>

      {claimQuery.isLoading && <LoadingSkeleton variant="detail" />}

      {claimQuery.isError && (
        <ErrorState
          title="Could not load claim"
          message="This claim could not be found or you do not have permission to view it."
          onRetry={() => void claimQuery.refetch()}
        />
      )}

      {claim && (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={claim.itemType === 'LOST' ? 'rose' : 'emerald'}
                    size="sm"
                  >
                    {claim.itemType === 'LOST' ? 'Lost Item' : 'Found Item'}
                  </Badge>
                  <StatusBadge kind="claim" status={claim.status} size="sm" />
                  {item && (
                    <StatusBadge kind="item" status={item.status} size="sm" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-uiu-navy">
                  Claim for {claim.itemTitle}
                </h2>
              </div>

              <Link to={`/portal/items/${claim.itemId}`} className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  View Item
                </Button>
              </Link>
            </CardContent>
          </Card>

          {claim.status === 'DISPUTED' && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="h-5 w-5 text-amber-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Claim Disputed — Admin Review Active</p>
                  <p className="text-amber-800 mt-0.5">
                    This claim has been escalated. An administrator will review all
                    competing claims and proofs before issuing a binding decision.
                  </p>
                </div>
              </div>
              {isAdmin && (
                <Link to="/admin/disputes" className="shrink-0">
                  <Button size="sm" variant="secondary">
                    Open Admin Disputes
                  </Button>
                </Link>
              )}
            </div>
          )}

          <ClaimVerificationCard
            claim={claim}
            verificationPrompt={item?.verificationPrompt}
          />

          {canReview && <ClaimReviewActions claimId={claim.id} />}

          {showHandover && (
            <HandoverConfirmCard
              claim={claim}
              currentUserId={user?.id}
              isReporter={isReporter}
            />
          )}

          {canEscalateDispute && (
            <Card>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <Scale className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-uiu-navy">
                      Disagree with the claim outcome?
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Escalate this claim to UIU Administrators for formal dispute review.
                    </p>
                  </div>
                </div>
                <Button
                  variant="danger-outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => setDisputeModalOpen(true)}
                >
                  Escalate to Admin Dispute
                </Button>
              </CardContent>
            </Card>
          )}

          <DisputeEscalateModal
            open={disputeModalOpen}
            onClose={() => setDisputeModalOpen(false)}
            claimId={claim.id}
          />
        </div>
      )}
    </div>
  );
}
