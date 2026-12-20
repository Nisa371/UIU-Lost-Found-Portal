import { AlertTriangle, Check, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type { ItemStatus, ItemType } from '@/types';
import { cn } from '@/utils/cn';

export interface ItemStatusTimelineProps {
  status: ItemStatus;
  type?: ItemType;
  rejectionReason?: string;
}

const FOUND_TIMELINE_STEPS: Array<{ id: string; label: string; desc: string }> = [
  { id: 'PENDING_APPROVAL', label: 'Pending Approval', desc: 'Awaiting Admin review' },
  { id: 'APPROVED', label: 'Approved & Listed', desc: 'Visible on portal' },
  { id: 'CLAIM_IN_PROGRESS', label: 'Claim Verification', desc: 'Reviewing ownership proof' },
  { id: 'HANDOVER_PENDING', label: 'Handover Pending', desc: 'Coordinating pickup' },
  { id: 'RESOLVED', label: 'Resolved', desc: 'Item returned & closed' },
];

const LOST_TIMELINE_STEPS: Array<{ id: string; label: string; desc: string }> = [
  { id: 'PENDING_APPROVAL', label: 'Pending Approval', desc: 'Awaiting Admin review' },
  {
    id: 'APPROVED',
    label: 'Approved & Listed',
    desc: 'Visible on portal — a finder can message you',
  },
  { id: 'RESOLVED', label: 'Resolved', desc: 'Item recovered & closed' },
];

const FOUND_STATUS_TO_STEP_INDEX: Record<ItemStatus, number> = {
  PENDING_APPROVAL: 0,
  REJECTED: 0,
  APPROVED: 1,
  CLAIM_IN_PROGRESS: 2,
  DISPUTED: 2,
  HANDOVER_PENDING: 3,
  RESOLVED: 4,
  ARCHIVED: 4,
};

const LOST_STATUS_TO_STEP_INDEX: Record<ItemStatus, number> = {
  PENDING_APPROVAL: 0,
  REJECTED: 0,
  APPROVED: 1,
  CLAIM_IN_PROGRESS: 1,
  DISPUTED: 1,
  HANDOVER_PENDING: 1,
  RESOLVED: 2,
  ARCHIVED: 2,
};

export function ItemStatusTimeline({
  status,
  type = 'FOUND',
  rejectionReason,
}: ItemStatusTimelineProps) {
  const steps = type === 'LOST' ? LOST_TIMELINE_STEPS : FOUND_TIMELINE_STEPS;
  const activeStep =
    type === 'LOST'
      ? LOST_STATUS_TO_STEP_INDEX[status]
      : FOUND_STATUS_TO_STEP_INDEX[status];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Lifecycle Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {status === 'REJECTED' && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
          >
            <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">Posting Rejected by Admin</p>
              <p className="mt-0.5 text-rose-800">
                {rejectionReason || 'Please review the item details and resubmit.'}
              </p>
            </div>
          </div>
        )}

        {status === 'DISPUTED' && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900"
          >
            <AlertTriangle
              className="h-4 w-4 shrink-0 mt-0.5 text-amber-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Dispute Under Admin Review</p>
              <p className="mt-0.5 text-amber-800">
                Normal claiming is paused until an Admin resolves the competing or
                contested claim.
              </p>
            </div>
          </div>
        )}

        <ol className="space-y-3">
          {steps.map((step, index) => {
            const isResolvedState = status === 'RESOLVED' || status === 'ARCHIVED';
            const isCompleted =
              status !== 'REJECTED' &&
              (index < activeStep || (isResolvedState && index === activeStep));
            const isCurrent =
              status !== 'REJECTED' && !isResolvedState && index === activeStep;

            return (
              <li key={step.id} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold mt-0.5',
                    isCompleted && 'bg-emerald-600 text-white',
                    isCurrent && 'bg-uiu-orange text-white ring-4 ring-uiu-orange-light',
                    !isCompleted && !isCurrent && 'bg-slate-100 text-slate-400',
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <div className="min-w-0">
                  <p
                    className={cn(
                      'text-sm font-medium',
                      isCurrent
                        ? 'text-uiu-navy'
                        : isCompleted
                          ? 'text-emerald-800'
                          : 'text-slate-400',
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-slate-500">{step.desc}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
