import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileCheck2,
  MapPin,
  MessageSquare,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ConfirmDialog,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { useStartOrOpenChat } from '@/features/chat/hooks/useChat';
import { ClaimSubmitModal } from '@/features/claims/components/ClaimSubmitModal';
import { ItemImageGallery } from '@/features/items/components/ItemImageGallery';
import { ItemStatusTimeline } from '@/features/items/components/ItemStatusTimeline';
import { useResolveLostItem } from '@/features/items/hooks/useItemMutations';
import { usePermissions } from '@/hooks/usePermissions';
import { useToast } from '@/hooks/useToast';
import { itemService } from '@/services';
import { ApiError } from '@/types';

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = usePermissions();
  const { showToast } = useToast();
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const startChat = useStartOrOpenChat();
  const resolveLostMutation = useResolveLostItem();

  const itemQuery = useQuery({
    queryKey: ['items', 'detail', id],
    queryFn: () => itemService.getItemById(id!),
    enabled: Boolean(id),
  });

  const item = itemQuery.data;
  const isClaimableStatus =
    item?.status === 'APPROVED' ||
    item?.status === 'CLAIM_IN_PROGRESS' ||
    (item?.type === 'FOUND' && item?.status === 'DISPUTED');

  const handleOpenChat = async () => {
    if (!item) return;
    try {
      const thread = await startChat.mutateAsync({
        itemId: item.id,
        claimId: item.activeClaimId,
      });
      navigate(`/portal/messages/${thread.id}`);
    } catch (error) {
      showToast({
        title: 'Could not open chat',
        message:
          error instanceof ApiError
            ? error.message
            : 'Unable to start a conversation right now.',
        variant: 'error',
      });
    }
  };

  const handleConfirmResolveLost = async () => {
    if (!item) return;
    try {
      await resolveLostMutation.mutateAsync(item.id);
      showToast({
        title: 'Item marked as Resolved',
        message: `"${item.title}" has been marked as recovered and closed.`,
        variant: 'success',
      });
      setResolveDialogOpen(false);
    } catch (error) {
      showToast({
        title: 'Could not mark as resolved',
        message:
          error instanceof ApiError ? error.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/portal/items"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-uiu-navy"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Listings
      </Link>

      {itemQuery.isLoading && <LoadingSkeleton variant="detail" />}

      {itemQuery.isError && (
        <ErrorState
          title="Could not load item details"
          message="This listing may have been withdrawn or is temporarily unavailable."
          onRetry={() => void itemQuery.refetch()}
        />
      )}

      {item && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-5">
            <ItemImageGallery images={item.images} title={item.title} />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Item Description</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-uiu-slate leading-relaxed">
                  {item.description}
                </p>

                {item.verificationPrompt && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-2.5 text-sm text-blue-950">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 mt-0.5 text-blue-600"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold">
                        Ownership Verification Question
                      </p>
                      <p className="mt-0.5 text-blue-900">
                        {item.verificationPrompt}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <ItemStatusTimeline
              type={item.type}
              status={item.status}
              rejectionReason={item.rejectionReason}
            />
          </div>

          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={item.type === 'LOST' ? 'rose' : 'emerald'}
                    size="sm"
                  >
                    {item.type === 'LOST' ? 'Lost Item' : 'Found Item'}
                  </Badge>
                  <Badge variant="neutral" size="sm">
                    {item.categoryName}
                  </Badge>
                  <StatusBadge kind="item" status={item.status} size="sm" />
                </div>

                <h2 className="text-2xl font-bold text-uiu-navy leading-snug">
                  {item.title}
                </h2>

                <dl className="space-y-3 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        {item.type === 'LOST' ? 'Last Seen Location' : 'Location Found'}
                      </dt>
                      <dd className="font-medium text-uiu-navy">{item.location}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar
                      className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        {item.type === 'LOST' ? 'Date Lost' : 'Date Found'}
                      </dt>
                      <dd className="font-medium text-uiu-navy">
                        {item.dateOccurred}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <User
                      className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Posted By
                      </dt>
                      <dd className="font-medium text-uiu-navy">
                        {item.reporter.fullName}
                        {item.reporter.department
                          ? ` (${item.reporter.department})`
                          : ''}
                      </dd>
                    </div>
                  </div>

                  {item.type === 'FOUND' && (
                    <div className="flex items-start gap-2.5">
                      <FileCheck2
                        className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Claims Submitted
                        </dt>
                        <dd className="font-medium text-uiu-navy tabular-nums">
                          {item.claimsCount}
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>

                {/* Role / Owner-Aware Actions */}
                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  {isAdmin ? (
                    <>
                      <p className="rounded-lg bg-slate-100 px-3 py-2.5 text-xs text-slate-700 leading-relaxed">
                        Viewing as Administrator. Use the Admin Console to moderate
                        postings or resolve disputes.
                      </p>
                      <Link to="/admin" className="block">
                        <Button variant="secondary" fullWidth>
                          Open Admin Console
                        </Button>
                      </Link>
                    </>
                  ) : item.isOwner ? (
                    <>
                      <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
                        You posted this item.
                      </p>
                      {item.type === 'LOST' && item.status === 'APPROVED' && (
                        <Button
                          variant="primary"
                          fullWidth
                          onClick={() => setResolveDialogOpen(true)}
                          leftIcon={
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          }
                        >
                          Mark as Found / Resolved
                        </Button>
                      )}
                      <Link to="/portal/my-posts" className="block">
                        <Button variant="outline" fullWidth>
                          Manage in My Posts
                        </Button>
                      </Link>
                      {item.claimsCount > 0 && (
                        <Link to="/portal/my-claims" className="block">
                          <Button variant="primary" fullWidth>
                            Review Incoming Claims ({item.claimsCount})
                          </Button>
                        </Link>
                      )}
                    </>
                  ) : item.hasActiveClaim && item.activeClaimId ? (
                    <>
                      <p className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs font-medium text-blue-900">
                        You have an active claim on this item.
                      </p>
                      <Link
                        to={`/portal/claims/${item.activeClaimId}`}
                        className="block"
                      >
                        <Button variant="primary" fullWidth>
                          View My Claim Status
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        fullWidth
                        isLoading={startChat.isPending}
                        onClick={() => void handleOpenChat()}
                        leftIcon={
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        }
                      >
                        Open Handover Chat
                      </Button>
                    </>
                  ) : isClaimableStatus && item.type === 'FOUND' ? (
                    <>
                      <Button
                        variant="primary"
                        fullWidth
                        onClick={() => setClaimModalOpen(true)}
                        leftIcon={
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        }
                      >
                        Claim This Item
                      </Button>
                      <Button
                        variant="outline"
                        fullWidth
                        isLoading={startChat.isPending}
                        onClick={() => void handleOpenChat()}
                        leftIcon={
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        }
                      >
                        Message Reporter
                      </Button>
                    </>
                  ) : isClaimableStatus && item.type === 'LOST' ? (
                    <>
                      <p className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2.5 text-xs text-blue-900 leading-relaxed">
                        Lost item report: If you found this item on campus, message the
                        reporter to arrange handover.
                      </p>
                      <Button
                        variant="primary"
                        fullWidth
                        isLoading={startChat.isPending}
                        onClick={() => void handleOpenChat()}
                        leftIcon={
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                        }
                      >
                        I Found This — Message Reporter
                      </Button>
                    </>
                  ) : (
                    <p className="rounded-lg bg-slate-100 px-3 py-2.5 text-xs text-slate-600 leading-relaxed">
                      New claims are not currently open for items in{' '}
                      <strong className="text-uiu-navy">
                        {item.status.replace(/_/g, ' ').toLowerCase()}
                      </strong>{' '}
                      status.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {item && item.type === 'FOUND' && !isAdmin && (
        <ClaimSubmitModal
          open={claimModalOpen}
          onClose={() => setClaimModalOpen(false)}
          item={item}
          onSuccess={(created) => navigate(`/portal/claims/${created.id}`)}
        />
      )}

      <ConfirmDialog
        open={resolveDialogOpen}
        onClose={() => setResolveDialogOpen(false)}
        onConfirm={() => void handleConfirmResolveLost()}
        title="Mark lost item as recovered?"
        description={
          item
            ? `Confirm that you have recovered "${item.title}". This will close the listing and mark it as Resolved.`
            : ''
        }
        confirmLabel="Mark as Resolved"
        variant="primary"
        isLoading={resolveLostMutation.isPending}
      />
    </div>
  );
}
