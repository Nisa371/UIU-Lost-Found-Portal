import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  PackagePlus,
  SearchX,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import { Badge, Button, Card, CardContent, Tabs } from '@/components/ui';
import {
  useDeleteItem,
  useResolveLostItem,
} from '@/features/items/hooks/useItemMutations';
import { useToast } from '@/hooks/useToast';
import { itemService } from '@/services';
import type { Item, ItemStatus } from '@/types';

type PostTabId = 'ALL' | 'PENDING' | 'ACTIVE' | 'REJECTED' | 'RESOLVED';

const ACTIVE_STATUSES = new Set<ItemStatus>([
  'APPROVED',
  'CLAIM_IN_PROGRESS',
  'HANDOVER_PENDING',
  'DISPUTED',
]);

function matchesTab(item: Item, tab: PostTabId): boolean {
  if (tab === 'ALL') return true;
  if (tab === 'PENDING') return item.status === 'PENDING_APPROVAL';
  if (tab === 'ACTIVE') return ACTIVE_STATUSES.has(item.status);
  if (tab === 'REJECTED') return item.status === 'REJECTED';
  return item.status === 'RESOLVED' || item.status === 'ARCHIVED';
}

export function MyPostsPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<PostTabId>('ALL');
  const [withdrawTarget, setWithdrawTarget] = useState<Item | null>(null);
  const [resolveTarget, setResolveTarget] = useState<Item | null>(null);

  const myItemsQuery = useQuery({
    queryKey: ['items', 'mine'],
    queryFn: () => itemService.getMyItems(),
  });

  const deleteMutation = useDeleteItem();
  const resolveMutation = useResolveLostItem();

  const items = useMemo(() => myItemsQuery.data ?? [], [myItemsQuery.data]);

  const counts = useMemo(
    () => ({
      ALL: items.length,
      PENDING: items.filter((i) => matchesTab(i, 'PENDING')).length,
      ACTIVE: items.filter((i) => matchesTab(i, 'ACTIVE')).length,
      REJECTED: items.filter((i) => matchesTab(i, 'REJECTED')).length,
      RESOLVED: items.filter((i) => matchesTab(i, 'RESOLVED')).length,
    }),
    [items],
  );

  const filteredItems = useMemo(
    () => items.filter((item) => matchesTab(item, activeTab)),
    [items, activeTab],
  );

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return;
    try {
      await deleteMutation.mutateAsync(withdrawTarget.id);
      showToast({
        title: 'Posting withdrawn',
        message: `"${withdrawTarget.title}" has been removed.`,
        variant: 'success',
      });
      setWithdrawTarget(null);
    } catch {
      showToast({
        title: 'Could not withdraw posting',
        message: 'Please try again.',
        variant: 'error',
      });
    }
  };

  const handleConfirmResolve = async () => {
    if (!resolveTarget) return;
    try {
      await resolveMutation.mutateAsync(resolveTarget.id);
      showToast({
        title: 'Item marked as Resolved',
        message: `"${resolveTarget.title}" has been marked as recovered and closed.`,
        variant: 'success',
      });
      setResolveTarget(null);
    } catch {
      showToast({
        title: 'Could not mark as resolved',
        message: 'Please try again.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">My Posts</h2>
          <p className="mt-1 text-sm text-slate-600">
            Track Admin approval status, incoming claims, and manage your submitted items.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/portal/report/lost">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<SearchX className="h-4 w-4" aria-hidden="true" />}
            >
              Report Lost
            </Button>
          </Link>
          <Link to="/portal/report/found">
            <Button
              size="sm"
              leftIcon={<PackagePlus className="h-4 w-4" aria-hidden="true" />}
            >
              Report Found
            </Button>
          </Link>
        </div>
      </div>

      <Tabs
        ariaLabel="Post status filter"
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as PostTabId)}
        items={[
          { id: 'ALL', label: 'All Posts', count: counts.ALL },
          { id: 'PENDING', label: 'Pending Approval', count: counts.PENDING },
          { id: 'ACTIVE', label: 'Approved / Active', count: counts.ACTIVE },
          { id: 'REJECTED', label: 'Rejected', count: counts.REJECTED },
          { id: 'RESOLVED', label: 'Resolved', count: counts.RESOLVED },
        ]}
      />

      {myItemsQuery.isLoading && <LoadingSkeleton variant="card-grid" count={3} />}

      {myItemsQuery.isError && (
        <ErrorState
          message="Could not load your submitted posts."
          onRetry={() => void myItemsQuery.refetch()}
        />
      )}

      {!myItemsQuery.isLoading &&
        !myItemsQuery.isError &&
        filteredItems.length === 0 && (
          <EmptyState
            title={
              activeTab === 'ALL'
                ? 'You have not posted any items yet'
                : 'No posts in this status'
            }
            description={
              activeTab === 'ALL'
                ? 'Report a lost or found item on campus to get started.'
                : 'Switch tabs or submit a new Lost or Found report.'
            }
            actionNode={
              activeTab === 'ALL' ? (
                <Link to="/portal/report/found">
                  <Button size="sm">Report an Item</Button>
                </Link>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('ALL')}
                >
                  Show All Posts
                </Button>
              )
            }
          />
        )}

      {!myItemsQuery.isLoading &&
        !myItemsQuery.isError &&
        filteredItems.length > 0 && (
          <div className="space-y-4">
            {filteredItems.map((item) => {
              const thumb = item.images[0]?.thumbnailUrl ?? item.images[0]?.url;
              const canWithdraw =
                item.status !== 'RESOLVED' && item.status !== 'ARCHIVED';

              return (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      <div className="md:w-48 h-40 md:h-auto shrink-0 bg-slate-100 flex items-center justify-center overflow-hidden">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-slate-400" aria-hidden="true" />
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              variant={item.type === 'LOST' ? 'rose' : 'emerald'}
                              size="sm"
                            >
                              {item.type === 'LOST' ? 'Lost' : 'Found'}
                            </Badge>
                            <Badge variant="neutral" size="sm">
                              {item.categoryName}
                            </Badge>
                            <StatusBadge kind="item" status={item.status} size="sm" />
                          </div>

                          <div>
                            <h3 className="text-lg font-semibold text-uiu-navy">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                              {item.location}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                              {item.type === 'LOST' ? 'Lost' : 'Found'} {item.dateOccurred}
                            </span>
                          </div>

                          {item.status === 'REJECTED' && (
                            <div
                              role="alert"
                              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
                            >
                              <XCircle
                                className="h-4 w-4 text-rose-600 shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <p>
                                <strong>Admin Rejection Reason:</strong>{' '}
                                {item.rejectionReason ||
                                  'No specific reason provided. Please review and resubmit.'}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                          <Link to={`/portal/items/${item.id}`}>
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </Link>
                          {item.type === 'LOST' && item.status === 'APPROVED' && (
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              }
                              onClick={() => setResolveTarget(item)}
                            >
                              Mark as Found
                            </Button>
                          )}
                          {item.claimsCount > 0 && (
                            <Link to="/portal/my-claims">
                              <Button variant="secondary" size="sm">
                                Review Claims ({item.claimsCount})
                              </Button>
                            </Link>
                          )}
                          {canWithdraw && (
                            <Button
                              variant="danger-ghost"
                              size="sm"
                              leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                              onClick={() => setWithdrawTarget(item)}
                            >
                              Withdraw
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

      <ConfirmDialog
        open={Boolean(resolveTarget)}
        onClose={() => setResolveTarget(null)}
        onConfirm={() => void handleConfirmResolve()}
        title="Mark lost item as recovered?"
        description={
          resolveTarget
            ? `Confirm that you have recovered "${resolveTarget.title}". This will close the listing and mark it as Resolved.`
            : ''
        }
        confirmLabel="Mark as Resolved"
        variant="primary"
        isLoading={resolveMutation.isPending}
      />

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={() => void handleConfirmWithdraw()}
        title="Withdraw posting?"
        description={
          withdrawTarget
            ? `Are you sure you want to withdraw "${withdrawTarget.title}"? This will remove the listing from the portal.`
            : ''
        }
        confirmLabel="Withdraw Posting"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
