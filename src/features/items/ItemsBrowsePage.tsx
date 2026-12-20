import { useQuery } from '@tanstack/react-query';
import { PackagePlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/feedback';
import { Button, Pagination } from '@/components/ui';
import { ItemCard } from '@/features/items/components/ItemCard';
import { ItemFiltersBar } from '@/features/items/components/ItemFiltersBar';
import { useItemFilters } from '@/hooks/useItemFilters';
import { usePermissions } from '@/hooks/usePermissions';
import { categoryService, itemService } from '@/services';

const PAGE_LIMIT = 9;

export function ItemsBrowsePage() {
  const { isAdmin } = usePermissions();
  const {
    filters,
    activeFilterCount,
    setFilter,
    setSort,
    setPage,
    clearFilters,
  } = useItemFilters();
  const [searchDraft, setSearchDraft] = useState(filters.search);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  const categoriesQuery = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: () => categoryService.getCategories(),
  });

  const itemsQuery = useQuery({
    queryKey: ['items', 'list', filters],
    queryFn: () =>
      itemService.getItems({
        page: filters.page,
        limit: PAGE_LIMIT,
        type: filters.type,
        search: filters.search || undefined,
        categoryId: filters.categoryId || undefined,
        location: filters.location || undefined,
        status: filters.status,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      }),
  });

  const handleSearchChange = (nextValue: string) => {
    setSearchDraft(nextValue);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      setFilter('search', nextValue);
    }, 250);
  };

  const handleClearFilters = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchDraft('');
    clearFilters();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
            Browse Lost &amp; Found Listings
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Search and filter both lost and found reports across the UIU campus.
          </p>
        </div>
        {!isAdmin && (
          <Link to="/portal/report/found">
            <Button
              size="sm"
              leftIcon={<PackagePlus className="h-4 w-4" aria-hidden="true" />}
            >
              Report an Item
            </Button>
          </Link>
        )}
      </div>

      <ItemFiltersBar
        filters={filters}
        activeFilterCount={activeFilterCount}
        categories={categoriesQuery.data ?? []}
        searchValue={searchDraft}
        onSearchChange={handleSearchChange}
        onFilterChange={setFilter}
        onSortChange={setSort}
        onClearFilters={handleClearFilters}
      />

      {itemsQuery.isLoading && <LoadingSkeleton variant="card-grid" count={6} />}

      {itemsQuery.isError && (
        <ErrorState
          message="Unable to load lost & found listings. Please try again."
          onRetry={() => void itemsQuery.refetch()}
        />
      )}

      {!itemsQuery.isLoading &&
        !itemsQuery.isError &&
        itemsQuery.data &&
        itemsQuery.data.data.length === 0 && (
          <EmptyState
            title="No listings match your filters"
            description="Try adjusting your search keywords, category, location, or date range."
            actionLabel="Clear filters"
            onAction={handleClearFilters}
          />
        )}

      {!itemsQuery.isLoading &&
        !itemsQuery.isError &&
        itemsQuery.data &&
        itemsQuery.data.data.length > 0 && (
          <div className="space-y-5">
            <p className="text-sm text-slate-500 tabular-nums">
              {itemsQuery.data.meta.totalItems} listing
              {itemsQuery.data.meta.totalItems === 1 ? '' : 's'} found
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {itemsQuery.data.data.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>

            <Pagination
              page={itemsQuery.data.meta.page}
              totalPages={itemsQuery.data.meta.totalPages}
              totalItems={itemsQuery.data.meta.totalItems}
              limit={itemsQuery.data.meta.limit}
              onPageChange={setPage}
            />
          </div>
        )}
    </div>
  );
}
