import { useQuery } from '@tanstack/react-query';
import { Calendar, FileCheck2, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import { Badge, Button, Card, CardContent, Tabs } from '@/components/ui';
import { claimService } from '@/services';
import type { Claim } from '@/types';

type ClaimTab = 'submitted' | 'incoming';

function ClaimList({
  claims,
  mode,
}: {
  claims: Claim[];
  mode: ClaimTab;
}) {
  return (
    <div className="space-y-4">
      {claims.map((claim) => (
        <Card key={claim.id}>
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={claim.itemType === 'LOST' ? 'rose' : 'emerald'}
                  size="sm"
                >
                  {claim.itemType === 'LOST' ? 'Lost' : 'Found'}
                </Badge>
                <StatusBadge kind="claim" status={claim.status} size="sm" />
              </div>

              <h3 className="text-base font-semibold text-uiu-navy truncate">
                {claim.itemTitle}
              </h3>

              <p className="text-sm text-slate-600 line-clamp-2">
                {claim.verificationAnswer}
              </p>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                {mode === 'incoming' && (
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    Claimant: {claim.claimant.fullName} ({claim.claimant.universityId})
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Submitted {claim.createdAt.slice(0, 10)}
                </span>
              </div>

              {claim.reviewerNotes && (
                <p className="text-xs text-slate-600 italic bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-100">
                  Note: {claim.reviewerNotes}
                </p>
              )}
            </div>

            <div className="shrink-0">
              <Link to={`/portal/claims/${claim.id}`}>
                <Button variant="outline" size="sm">
                  {mode === 'incoming' ? 'Review Claim' : 'View Details'}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function MyClaimsPage() {
  const [activeTab, setActiveTab] = useState<ClaimTab>('submitted');

  const submittedQuery = useQuery({
    queryKey: ['claims', 'mine', 'claimant'],
    queryFn: () => claimService.getMyClaims('claimant'),
  });

  const incomingQuery = useQuery({
    queryKey: ['claims', 'mine', 'reporter'],
    queryFn: () => claimService.getMyClaims('reporter'),
  });

  const activeQuery = activeTab === 'submitted' ? submittedQuery : incomingQuery;
  const activeClaims = activeQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">My Claims</h2>
        <p className="mt-1 text-sm text-slate-600">
          Track claims you submitted and verify incoming ownership proofs on your postings.
        </p>
      </div>

      <Tabs
        ariaLabel="Claim direction"
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as ClaimTab)}
        items={[
          {
            id: 'submitted',
            label: 'My Submitted Claims',
            count: submittedQuery.data?.length ?? 0,
          },
          {
            id: 'incoming',
            label: 'Incoming Claims to Review',
            count: incomingQuery.data?.length ?? 0,
          },
        ]}
      />

      {activeQuery.isLoading && <LoadingSkeleton variant="card-grid" count={3} />}

      {activeQuery.isError && (
        <ErrorState
          message="Could not load claims right now."
          onRetry={() => void activeQuery.refetch()}
        />
      )}

      {!activeQuery.isLoading &&
        !activeQuery.isError &&
        activeClaims.length === 0 && (
          <EmptyState
            icon={<FileCheck2 className="h-6 w-6" aria-hidden="true" />}
            title={
              activeTab === 'submitted'
                ? 'No submitted claims yet'
                : 'No incoming claims to review'
            }
            description={
              activeTab === 'submitted'
                ? 'Browse Lost & Found listings to claim an item you have lost.'
                : 'When someone claims one of your found items, it will appear here for verification.'
            }
            actionNode={
              activeTab === 'submitted' ? (
                <Link to="/portal/items">
                  <Button size="sm">Browse Listings</Button>
                </Link>
              ) : undefined
            }
          />
        )}

      {!activeQuery.isLoading &&
        !activeQuery.isError &&
        activeClaims.length > 0 && (
          <ClaimList claims={activeClaims} mode={activeTab} />
        )}
    </div>
  );
}
