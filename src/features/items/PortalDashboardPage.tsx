import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  FileCheck2,
  FolderOpen,
  MessageSquare,
  PackagePlus,
  Search,
  SearchX,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { ItemCard } from '@/features/items/components/ItemCard';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { chatService, claimService, itemService } from '@/services';

export function PortalDashboardPage() {
  const { user } = useAuth();
  const { isAdmin } = usePermissions();

  const myItemsQuery = useQuery({
    queryKey: ['items', 'mine'],
    queryFn: () => itemService.getMyItems(),
    enabled: !isAdmin,
  });

  const submittedClaimsQuery = useQuery({
    queryKey: ['claims', 'mine', 'claimant'],
    queryFn: () => claimService.getMyClaims('claimant'),
    enabled: !isAdmin,
  });

  const incomingClaimsQuery = useQuery({
    queryKey: ['claims', 'mine', 'reporter'],
    queryFn: () => claimService.getMyClaims('reporter'),
    enabled: !isAdmin,
  });

  const threadsQuery = useQuery({
    queryKey: ['chat', 'threads'],
    queryFn: () => chatService.getThreads(),
  });

  const latestItemsQuery = useQuery({
    queryKey: ['items', 'latest-approved'],
    queryFn: () => itemService.getItems({ status: 'APPROVED', limit: 3 }),
  });

  const unreadMessages = (threadsQuery.data ?? []).reduce(
    (sum, thread) => sum + thread.unreadCount,
    0,
  );

  const kpis = [
    {
      label: 'My Posts',
      value: myItemsQuery.data?.length ?? 0,
      to: '/portal/my-posts',
      icon: <FolderOpen className="h-5 w-5 text-uiu-orange" aria-hidden="true" />,
    },
    {
      label: 'My Submitted Claims',
      value: submittedClaimsQuery.data?.length ?? 0,
      to: '/portal/my-claims',
      icon: <FileCheck2 className="h-5 w-5 text-blue-600" aria-hidden="true" />,
    },
    {
      label: 'Incoming Claims',
      value: incomingClaimsQuery.data?.length ?? 0,
      to: '/portal/my-claims',
      icon: <FileCheck2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
    },
    {
      label: 'Unread Messages',
      value: unreadMessages,
      to: '/portal/messages',
      icon: <MessageSquare className="h-5 w-5 text-rose-600" aria-hidden="true" />,
    },
  ];

  const myRecentPosts = (myItemsQuery.data ?? []).slice(0, 3);
  const myRecentClaims = (submittedClaimsQuery.data ?? []).slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
            Portal Dashboard
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Welcome back, <span className="font-medium text-uiu-navy">{user?.fullName}</span>.
            Manage your lost &amp; found activity below.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin ? (
            <Link to="/admin">
              <Button variant="secondary" size="sm">
                Open Admin Console
              </Button>
            </Link>
          ) : (
            <>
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
                  variant="primary"
                  size="sm"
                  leftIcon={<PackagePlus className="h-4 w-4" aria-hidden="true" />}
                >
                  Report Found
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* KPI Summary Cards (Student/Staff only) */}
      {!isAdmin && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <Link key={kpi.label} to={kpi.to} className="block group">
              <Card className="p-5 transition-shadow group-hover:shadow-md h-full">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {kpi.label}
                  </p>
                  {kpi.icon}
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-bold text-uiu-navy tabular-nums">
                  {kpi.value}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            to: '/portal/items',
            title: 'Browse All Listings',
            desc: 'Search Lost & Found campus reports',
            icon: <Search className="h-4 w-4 text-uiu-orange" aria-hidden="true" />,
          },
          ...(isAdmin
            ? [
                {
                  to: '/admin',
                  title: 'Open Admin Console',
                  desc: 'Moderate posts, disputes & reports',
                  icon: <FolderOpen className="h-4 w-4 text-amber-600" aria-hidden="true" />,
                },
              ]
            : [
                {
                  to: '/portal/report/lost',
                  title: 'Report a Lost Item',
                  desc: 'Add location, date, and description',
                  icon: <SearchX className="h-4 w-4 text-rose-600" aria-hidden="true" />,
                },
                {
                  to: '/portal/report/found',
                  title: 'Report a Found Item',
                  desc: 'Upload photo & verification prompt',
                  icon: <PackagePlus className="h-4 w-4 text-emerald-600" aria-hidden="true" />,
                },
              ]),
          {
            to: '/portal/messages',
            title: 'Handover Messages',
            desc: 'Coordinate safe campus pickup',
            icon: <MessageSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />,
          },
        ].map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-uiu-orange/50 hover:shadow-sm transition-all"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
              {action.icon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-uiu-navy">{action.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity (Student/Staff only) */}
      {!isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">My Recent Posts</CardTitle>
            <Link
              to="/portal/my-posts"
              className="text-xs font-medium text-uiu-orange hover:text-uiu-orange-hover inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {myItemsQuery.isLoading && <LoadingSkeleton variant="line" count={3} />}
            {myItemsQuery.isError && (
              <ErrorState
                message="Could not load your posts."
                onRetry={() => void myItemsQuery.refetch()}
              />
            )}
            {!myItemsQuery.isLoading &&
              !myItemsQuery.isError &&
              myRecentPosts.length === 0 && (
                <EmptyState
                  title="No posts yet"
                  description="Report a lost or found item to get started."
                />
              )}
            {myRecentPosts.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {myRecentPosts.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      to={`/portal/items/${item.id}`}
                      className="flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-uiu-navy group-hover:text-uiu-orange transition-colors">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.type === 'LOST' ? 'Lost' : 'Found'} &bull; {item.location}
                        </p>
                      </div>
                      <StatusBadge kind="item" status={item.status} size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">My Recent Claims</CardTitle>
            <Link
              to="/portal/my-claims"
              className="text-xs font-medium text-uiu-orange hover:text-uiu-orange-hover inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {submittedClaimsQuery.isLoading && (
              <LoadingSkeleton variant="line" count={3} />
            )}
            {submittedClaimsQuery.isError && (
              <ErrorState
                message="Could not load your claims."
                onRetry={() => void submittedClaimsQuery.refetch()}
              />
            )}
            {!submittedClaimsQuery.isLoading &&
              !submittedClaimsQuery.isError &&
              myRecentClaims.length === 0 && (
                <EmptyState
                  title="No claims submitted"
                  description="Browse listings to claim an item you have lost."
                />
              )}
            {myRecentClaims.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {myRecentClaims.map((claim) => (
                  <li key={claim.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      to={`/portal/claims/${claim.id}`}
                      className="flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-uiu-navy group-hover:text-uiu-orange transition-colors">
                          {claim.itemTitle}
                        </p>
                        <p className="text-xs text-slate-500">
                          Submitted {claim.createdAt.slice(0, 10)}
                        </p>
                      </div>
                      <StatusBadge kind="claim" status={claim.status} size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
      )}

      {/* Latest Approved Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-uiu-navy">
              Latest Approved Campus Listings
            </h3>
            <p className="text-xs text-slate-500">
              Recent lost &amp; found items verified by Admin.
            </p>
          </div>
          <Link
            to="/portal/items"
            className="text-sm font-medium text-uiu-orange hover:text-uiu-orange-hover inline-flex items-center gap-1"
          >
            Browse all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {latestItemsQuery.isLoading && <LoadingSkeleton variant="card-grid" count={3} />}
        {latestItemsQuery.isError && (
          <ErrorState
            message="Could not load latest campus listings."
            onRetry={() => void latestItemsQuery.refetch()}
          />
        )}
        {latestItemsQuery.data && latestItemsQuery.data.data.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {latestItemsQuery.data.data.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
