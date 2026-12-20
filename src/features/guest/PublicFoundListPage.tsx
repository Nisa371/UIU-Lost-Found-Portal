import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Search, ShieldCheck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Pagination,
  Select,
} from '@/components/ui';
import { categoryService, itemService } from '@/services';

const PAGE_LIMIT = 6;

export function PublicFoundListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const categoryId = searchParams.get('categoryId') ?? '';
  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const updateParam = (key: string, value: string, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const categoriesQuery = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => categoryService.getPublicCategories(),
  });

  const itemsQuery = useQuery({
    queryKey: ['public-found-items', { search, categoryId, page }],
    queryFn: () =>
      itemService.getPublicFoundItems({
        page,
        limit: PAGE_LIMIT,
        search: search || undefined,
        categoryId: categoryId || undefined,
      }),
  });

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...(categoriesQuery.data ?? []).map((cat) => ({
      value: cat.id,
      label: cat.name,
    })),
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
          Found Items Directory
        </h2>
        <p className="text-sm text-slate-600">
          Browse approved items found across the UIU campus.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm text-emerald-900">
        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
        <p>
          <strong>Guest Privacy Notice:</strong> Only general, non-sensitive found item
          information is shown here. Sign in with your UIU account to browse lost reports,
          claim an item, or chat with the finder.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="md:col-span-7 relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => updateParam('search', e.target.value)}
            placeholder="Search by item name, description, or campus area..."
            aria-label="Filter found items"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-uiu-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uiu-orange/40 focus-visible:border-uiu-orange"
          />
        </div>
        <div className="md:col-span-3">
          <Select
            aria-label="Category"
            value={categoryId}
            onChange={(e) => updateParam('categoryId', e.target.value)}
            options={categoryOptions}
          />
        </div>
        <div className="md:col-span-2">
          <Button
            variant="outline"
            fullWidth
            onClick={clearFilters}
            disabled={!search && !categoryId}
          >
            Clear
          </Button>
        </div>
      </div>

      {itemsQuery.isLoading && <LoadingSkeleton variant="card-grid" count={6} />}

      {itemsQuery.isError && (
        <ErrorState
          message="Unable to load found item listings. Please try again."
          onRetry={() => void itemsQuery.refetch()}
        />
      )}

      {!itemsQuery.isLoading &&
        !itemsQuery.isError &&
        itemsQuery.data &&
        itemsQuery.data.data.length === 0 && (
          <EmptyState
            title="No matching found items"
            description="Try a different keyword or clear your selected filters."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        )}

      {!itemsQuery.isLoading &&
        !itemsQuery.isError &&
        itemsQuery.data &&
        itemsQuery.data.data.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {itemsQuery.data.data.map((item) => (
                <Card key={item.id} className="flex flex-col overflow-hidden">
                  <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No preview available
                      </div>
                    )}
                  </div>
                  <CardContent className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="neutral" size="sm">
                        {item.category.name}
                      </Badge>
                      <StatusBadge kind="item" status={item.status} size="sm" />
                    </div>
                    <h3 className="font-semibold text-uiu-navy leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2 flex-1">
                      {item.summary}
                    </p>
                    <div className="space-y-1 text-xs text-slate-500 pt-1">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.generalLocation}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Found {item.dateFound}</span>
                      </p>
                    </div>
                    <Link to={`/found/${item.id}`} className="pt-2">
                      <Button variant="outline" size="sm" fullWidth>
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Pagination
              page={itemsQuery.data.meta.page}
              totalPages={itemsQuery.data.meta.totalPages}
              totalItems={itemsQuery.data.meta.totalItems}
              limit={itemsQuery.data.meta.limit}
              onPageChange={(nextPage) => updateParam('page', String(nextPage), false)}
            />
          </>
        )}
    </div>
  );
}
