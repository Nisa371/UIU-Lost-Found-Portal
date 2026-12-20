import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Scale,
  Tags,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { ReportKpiGrid } from '@/features/admin/components/ReportKpiGrid';
import {
  useAdminDisputes,
  useAdminStatistics,
  usePendingModerationItems,
} from '@/features/admin/hooks/useAdmin';

export function AdminOverviewPage() {
  const statsQuery = useAdminStatistics();
  const pendingQuery = usePendingModerationItems(1, 3);
  const disputesQuery = useAdminDisputes('OPEN');

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
          Admin Console Overview
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review pending postings, manage item categories, resolve disputes, and
          track campus recovery statistics.
        </p>
      </div>

      {statsQuery.isLoading && <LoadingSkeleton variant="line" count={3} />}
      {statsQuery.isError && (
        <ErrorState
          message="Could not load admin statistics summary."
          onRetry={() => void statsQuery.refetch()}
        />
      )}
      {statsQuery.data && <ReportKpiGrid summary={statsQuery.data.summary} />}

      {/* Admin Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            to: '/admin/moderation',
            title: 'Post Moderation',
            desc: 'Approve or reject pending listings',
            icon: <ClipboardCheck className="h-5 w-5 text-amber-600" aria-hidden="true" />,
          },
          {
            to: '/admin/categories',
            title: 'Categories',
            desc: 'Add, edit, or deactivate categories',
            icon: <Tags className="h-5 w-5 text-blue-600" aria-hidden="true" />,
          },
          {
            to: '/admin/disputes',
            title: 'Disputed Claims',
            desc: 'Compare proofs & resolve disputes',
            icon: <Scale className="h-5 w-5 text-rose-600" aria-hidden="true" />,
          },
          {
            to: '/admin/reports',
            title: 'Statistics & Reports',
            desc: 'Visual charts, print & CSV export',
            icon: <BarChart3 className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
          },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-uiu-orange/50 hover:shadow-sm transition-all"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
              {item.icon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-uiu-navy">{item.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Pending Queues Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Pending Moderation Queue</CardTitle>
            <Link
              to="/admin/moderation"
              className="text-xs font-medium text-uiu-orange hover:text-uiu-orange-hover inline-flex items-center gap-1"
            >
              Open queue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {pendingQuery.isLoading && <LoadingSkeleton variant="line" count={3} />}
            {pendingQuery.data && pendingQuery.data.data.length === 0 && (
              <EmptyState
                title="Queue is empty"
                description="No postings are awaiting review right now."
              />
            )}
            {pendingQuery.data && pendingQuery.data.data.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {pendingQuery.data.data.map((post) => (
                  <li key={post.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-uiu-navy">
                          {post.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {post.type === 'LOST' ? 'Lost' : 'Found'} &bull;{' '}
                          {post.reporter.fullName}
                        </p>
                      </div>
                      <StatusBadge kind="item" status={post.status} size="sm" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Open Disputed Claims</CardTitle>
            <Link
              to="/admin/disputes"
              className="text-xs font-medium text-uiu-orange hover:text-uiu-orange-hover inline-flex items-center gap-1"
            >
              Resolve disputes <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {disputesQuery.isLoading && <LoadingSkeleton variant="line" count={3} />}
            {disputesQuery.data && disputesQuery.data.length === 0 && (
              <EmptyState
                title="No open disputes"
                description="All disputed claims have been resolved."
              />
            )}
            {disputesQuery.data && disputesQuery.data.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {disputesQuery.data.slice(0, 3).map((dispute) => (
                  <li key={dispute.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-uiu-navy">
                          {dispute.itemTitle}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          Raised by {dispute.raisedBy.fullName} &bull;{' '}
                          {dispute.competingClaims.length} competing claim
                          {dispute.competingClaims.length === 1 ? '' : 's'}
                        </p>
                      </div>
                      <StatusBadge kind="item" status="DISPUTED" size="sm" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
