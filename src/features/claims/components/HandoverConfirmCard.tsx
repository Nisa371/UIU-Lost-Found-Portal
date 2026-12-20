import { CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { useStartOrOpenChat } from '@/features/chat/hooks/useChat';
import { useConfirmHandover } from '@/features/claims/hooks/useClaimMutations';
import { useToast } from '@/hooks/useToast';
import { ApiError, type Claim } from '@/types';
import { cn } from '@/utils/cn';

export interface HandoverConfirmCardProps {
  claim: Claim;
  currentUserId?: string;
  isReporter: boolean;
}

export function HandoverConfirmCard({
  claim,
  currentUserId,
  isReporter,
}: HandoverConfirmCardProps) {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const confirmMutation = useConfirmHandover();
  const startChat = useStartOrOpenChat();

  const handleOpenChat = async () => {
    try {
      const thread = await startChat.mutateAsync({
        itemId: claim.itemId,
        claimId: claim.id,
      });
      navigate(`/portal/messages/${thread.id}`);
    } catch (error) {
      showToast({
        title: 'Could not open chat',
        message:
          error instanceof ApiError
            ? error.message
            : 'Unable to open handover chat right now.',
        variant: 'error',
      });
    }
  };

  const isClaimant = currentUserId === claim.claimant.id;
  const userAlreadyConfirmed =
    (isClaimant && claim.handoverConfirmedByClaimant) ||
    (isReporter && claim.handoverConfirmedByReporter);
  const canConfirm =
    claim.status === 'APPROVED' && (isClaimant || isReporter) && !userAlreadyConfirmed;

  const handleConfirm = async () => {
    try {
      const updated = await confirmMutation.mutateAsync(claim.id);
      showToast({
        title:
          updated.status === 'COMPLETED'
            ? 'Handover completed!'
            : 'Handover confirmed',
        message:
          updated.status === 'COMPLETED'
            ? 'Both parties confirmed. The item is now marked as Resolved.'
            : 'Waiting for the other party to confirm physical handover.',
        variant: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Could not confirm handover',
        message:
          error instanceof ApiError ? error.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  return (
    <Card
      className={cn(
        claim.status === 'COMPLETED'
          ? 'border-emerald-200 bg-emerald-50/40'
          : 'border-blue-200 bg-blue-50/30',
      )}
    >
      <CardHeader>
        <CardTitle className="text-base">
          {claim.status === 'COMPLETED'
            ? 'Handover Completed'
            : 'Physical Handover Confirmation'}
        </CardTitle>
        <CardDescription>
          {claim.status === 'COMPLETED'
            ? 'Both parties confirmed receipt. This claim is closed and the item is resolved.'
            : 'Coordinate pickup in a safe UIU campus location. Both parties must confirm handover.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2">
            {claim.handoverConfirmedByClaimant ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            )}
            <span
              className={
                claim.handoverConfirmedByClaimant
                  ? 'text-emerald-900 font-medium'
                  : 'text-slate-600'
              }
            >
              Claimant ({claim.claimant.fullName}):{' '}
              {claim.handoverConfirmedByClaimant ? 'Confirmed' : 'Pending'}
            </span>
          </li>
          <li className="flex items-center gap-2">
            {claim.handoverConfirmedByReporter ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            )}
            <span
              className={
                claim.handoverConfirmedByReporter
                  ? 'text-emerald-900 font-medium'
                  : 'text-slate-600'
              }
            >
              Item Reporter:{' '}
              {claim.handoverConfirmedByReporter ? 'Confirmed' : 'Pending'}
            </span>
          </li>
        </ul>

        {claim.status === 'APPROVED' && userAlreadyConfirmed && (
          <p className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs text-slate-600">
            You have confirmed handover. Waiting for the other party to confirm.
          </p>
        )}

        <div className="flex flex-wrap gap-2.5 pt-1">
          {canConfirm && (
            <Button
              variant="primary"
              onClick={() => void handleConfirm()}
              isLoading={confirmMutation.isPending}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              Confirm Physical Handover
            </Button>
          )}
          <Button
            variant="outline"
            isLoading={startChat.isPending}
            onClick={() => void handleOpenChat()}
            leftIcon={<MessageSquare className="h-4 w-4" aria-hidden="true" />}
          >
            Open Handover Chat
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
