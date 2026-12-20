import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  LogIn,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { itemService } from '@/services';

export function PublicFoundDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();

  const itemQuery = useQuery({
    queryKey: ['public-found-item', id],
    queryFn: () => itemService.getPublicFoundItemById(id!),
    enabled: Boolean(id),
  });

  return (
    <div className="space-y-6">
      <Link
        to="/found"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-uiu-navy"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Found Items
      </Link>

      {itemQuery.isLoading && <LoadingSkeleton variant="detail" />}

      {itemQuery.isError && (
        <ErrorState
          title="Listing unavailable"
          message="This found item could not be found or is no longer publicly listed."
          onRetry={() => void itemQuery.refetch()}
        />
      )}

      {itemQuery.data && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <Card className="overflow-hidden">
              <div className="aspect-[16/10] w-full bg-slate-100 flex items-center justify-center">
                {itemQuery.data.thumbnailUrl ? (
                  <img
                    src={itemQuery.data.thumbnailUrl}
                    alt={itemQuery.data.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm text-slate-400">No preview image</span>
                )}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral" size="sm">
                    {itemQuery.data.category.name}
                  </Badge>
                  <StatusBadge kind="item" status={itemQuery.data.status} size="sm" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-uiu-navy leading-snug">
                    {itemQuery.data.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {itemQuery.data.summary}
                  </p>
                </div>

                <dl className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        General Campus Location
                      </dt>
                      <dd className="text-uiu-navy font-medium">
                        {itemQuery.data.generalLocation}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Calendar
                      className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Date Found
                      </dt>
                      <dd className="text-uiu-navy font-medium">
                        {itemQuery.data.dateFound}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 flex items-start gap-2">
                  <ShieldCheck
                    className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p>
                    Personal details and ownership verification questions are hidden
                    in Guest view to prevent false claims.
                  </p>
                </div>

                {isAuthenticated ? (
                  <Link to={`/portal/items/${itemQuery.data.id}`} className="block">
                    <Button fullWidth>Open Full Listing &amp; Claim in Portal</Button>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    state={{ from: { pathname: `/portal/items/${itemQuery.data.id}` } }}
                    className="block"
                  >
                    <Button
                      fullWidth
                      leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
                    >
                      Sign in with UIU Account to Claim
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
