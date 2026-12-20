import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/feedback';
import { Pagination } from '@/components/ui';
import { ModerationCard } from '@/features/admin/components/ModerationCard';
import { RejectPostModal } from '@/features/admin/components/RejectPostModal';
import {
  useModerateItem,
  usePendingModerationItems,
} from '@/features/admin/hooks/useAdmin';
import { useToast } from '@/hooks/useToast';
import { ApiError, type Item } from '@/types';

const PAGE_LIMIT = 10;

export function ModerationQueuePage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Item | null>(null);

  const pendingQuery = usePendingModerationItems(page, PAGE_LIMIT);
  const moderateMutation = useModerateItem();

  const handleApprove = async (item: Item) => {
    setApprovingId(item.id);
    try {
      await moderateMutation.mutateAsync({
        itemId: item.id,
        input: { decision: 'APPROVE' },
      });
      showToast({
        title: 'Posting approved',
        message: `"${item.title}" is now visible on the portal.`,
        variant: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Approval failed',
        message:
          error instanceof ApiError
            ? error.message
            : 'Could not approve this posting.',
        variant: 'error',
      });
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
          Post Moderation Queue
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Verify submitted Lost &amp; Found reports before they are published to the portal.
        </p>
      </div>

      {pendingQuery.isLoading && <LoadingSkeleton variant="card-grid" count={3} />}

      {pendingQuery.isError && (
        <ErrorState
          message="Could not load pending postings."
          onRetry={() => void pendingQuery.refetch()}
        />
      )}

      {!pendingQuery.isLoading &&
        !pendingQuery.isError &&
        pendingQuery.data &&
        pendingQuery.data.data.length === 0 && (
          <EmptyState
            icon={<CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden="true" />}
            title="All caught up!"
            description="No postings pending moderation right now."
          />
        )}

      {!pendingQuery.isLoading &&
        !pendingQuery.isError &&
        pendingQuery.data &&
        pendingQuery.data.data.length > 0 && (
          <div className="space-y-4">
            {pendingQuery.data.data.map((item) => (
              <ModerationCard
                key={item.id}
                item={item}
                isApproving={
                  moderateMutation.isPending && approvingId === item.id
                }
                onApprove={(target) => void handleApprove(target)}
                onReject={setRejectTarget}
              />
            ))}

            <Pagination
              page={pendingQuery.data.meta.page}
              totalPages={pendingQuery.data.meta.totalPages}
              totalItems={pendingQuery.data.meta.totalItems}
              limit={pendingQuery.data.meta.limit}
              onPageChange={setPage}
            />
          </div>
        )}

      <RejectPostModal
        item={rejectTarget}
        onClose={() => setRejectTarget(null)}
      />
    </div>
  );
}
