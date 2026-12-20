import { Calendar, CheckCircle2, Scale, User } from 'lucide-react';
import { useState } from 'react';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/feedback';
import { Badge, Button, Card, CardContent, Tabs } from '@/components/ui';
import { DisputeComparisonModal } from '@/features/admin/components/DisputeComparisonModal';
import { useAdminDisputes } from '@/features/admin/hooks/useAdmin';
import type { ClaimDispute } from '@/types';

export function DisputeResolutionPage() {
  const [activeTab, setActiveTab] = useState<'OPEN' | 'RESOLVED'>('OPEN');
  const [selectedDispute, setSelectedDispute] = useState<ClaimDispute | null>(
    null,
  );

  const openQuery = useAdminDisputes('OPEN');
  const resolvedQuery = useAdminDisputes('RESOLVED');

  const activeQuery = activeTab === 'OPEN' ? openQuery : resolvedQuery;
  const disputes = activeQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
          Disputed Claims Resolution
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Inspect competing ownership claims side by side and issue binding decisions.
        </p>
      </div>

      <Tabs
        ariaLabel="Dispute status"
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'OPEN' | 'RESOLVED')}
        items={[
          {
            id: 'OPEN',
            label: 'Open Disputes',
            count: openQuery.data?.length ?? 0,
          },
          {
            id: 'RESOLVED',
            label: 'Resolved Disputes',
            count: resolvedQuery.data?.length ?? 0,
          },
        ]}
      />

      {activeQuery.isLoading && <LoadingSkeleton variant="card-grid" count={2} />}

      {activeQuery.isError && (
        <ErrorState
          message="Could not load disputed claims."
          onRetry={() => void activeQuery.refetch()}
        />
      )}

      {!activeQuery.isLoading && !activeQuery.isError && disputes.length === 0 && (
        <EmptyState
          icon={
            <CheckCircle2
              className="h-6 w-6 text-emerald-600"
              aria-hidden="true"
            />
          }
          title={
            activeTab === 'OPEN' ? 'No open disputes' : 'No resolved disputes yet'
          }
          description={
            activeTab === 'OPEN'
              ? 'All escalated claims have been handled.'
              : 'Resolved disputes will be archived here for audit reference.'
          }
        />
      )}

      {!activeQuery.isLoading && !activeQuery.isError && disputes.length > 0 && (
        <div className="space-y-4">
          {disputes.map((dispute) => (
            <Card key={dispute.id}>
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={dispute.status === 'OPEN' ? 'rose' : 'emerald'}
                      size="sm"
                    >
                      {dispute.status === 'OPEN' ? 'Open Dispute' : 'Resolved'}
                    </Badge>
                    {dispute.resolution && (
                      <Badge variant="slate" size="sm">
                        {dispute.resolution === 'AWARD_CLAIM'
                          ? 'Claim Approved'
                          : 'All Claims Rejected'}
                      </Badge>
                    )}
                    <Badge variant="neutral" size="sm">
                      {dispute.competingClaims.length} competing claim
                      {dispute.competingClaims.length === 1 ? '' : 's'}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-semibold text-uiu-navy">
                    {dispute.itemTitle}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {dispute.reason}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      Raised by {dispute.raisedBy.fullName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {dispute.createdAt.slice(0, 10)}
                    </span>
                  </div>

                  {dispute.adminNotes && (
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                      <strong>Admin Resolution Notes:</strong> {dispute.adminNotes}
                    </div>
                  )}
                </div>

                {dispute.status === 'OPEN' && (
                  <div className="shrink-0">
                    <Button
                      size="sm"
                      onClick={() => setSelectedDispute(dispute)}
                      leftIcon={<Scale className="h-4 w-4" aria-hidden="true" />}
                    >
                      Inspect &amp; Resolve
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DisputeComparisonModal
        dispute={selectedDispute}
        onClose={() => setSelectedDispute(null)}
      />
    </div>
  );
}
