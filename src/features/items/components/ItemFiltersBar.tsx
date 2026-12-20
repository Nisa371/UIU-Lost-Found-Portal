import { Filter, Search, X } from 'lucide-react';
import { useState } from 'react';
import { Button, Drawer, Input, Select, Tabs } from '@/components/ui';
import type { ItemFilterState, ItemSortBy } from '@/hooks/useItemFilters';
import {
  ITEM_STATUSES,
  type Category,
  type ItemStatus,
  type ItemType,
  type SortOrder,
} from '@/types';
import { ITEM_STATUS_META } from '@/utils/statusMaps';

export interface ItemFiltersBarProps {
  filters: ItemFilterState;
  activeFilterCount: number;
  categories: Category[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFilterChange: <K extends keyof Omit<ItemFilterState, 'page'>>(
    key: K,
    value: ItemFilterState[K],
  ) => void;
  onSortChange: (sortBy: ItemSortBy, sortOrder: SortOrder) => void;
  onClearFilters: () => void;
}

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest First' },
  { value: 'createdAt:asc', label: 'Oldest First' },
  { value: 'dateOccurred:desc', label: 'Most Recent Date Lost/Found' },
  { value: 'title:asc', label: 'Title (A–Z)' },
];

export function ItemFiltersBar({
  filters,
  activeFilterCount,
  categories,
  searchValue,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onClearFilters,
}: ItemFiltersBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    ...categories.map((cat) => ({ value: cat.id, label: cat.name })),
  ];

  const statusOptions = [
    { value: 'ALL', label: 'All Statuses' },
    ...ITEM_STATUSES.map((status) => ({
      value: status,
      label: ITEM_STATUS_META[status].label,
    })),
  ];

  const hasAnyFilter =
    filters.type !== 'ALL' ||
    Boolean(filters.search) ||
    Boolean(searchValue) ||
    activeFilterCount > 0;

  const currentSortValue = `${filters.sortBy}:${filters.sortOrder}`;

  const renderFilterInputs = () => (
    <>
      <Select
        label="Category"
        value={filters.categoryId}
        onChange={(e) => onFilterChange('categoryId', e.target.value)}
        options={categoryOptions}
      />
      <Select
        label="Status"
        value={filters.status}
        onChange={(e) =>
          onFilterChange('status', e.target.value as 'ALL' | ItemStatus)
        }
        options={statusOptions}
      />
      <Input
        label="Campus Location"
        placeholder="e.g., Library, Room 523"
        value={filters.location}
        onChange={(e) => onFilterChange('location', e.target.value)}
      />
      <Input
        label="Date From"
        type="date"
        value={filters.dateFrom}
        onChange={(e) => onFilterChange('dateFrom', e.target.value)}
      />
      <Input
        label="Date To"
        type="date"
        value={filters.dateTo}
        onChange={(e) => onFilterChange('dateTo', e.target.value)}
      />
    </>
  );

  return (
    <div className="space-y-4">
      <Tabs
        ariaLabel="Listing type"
        activeId={filters.type}
        onChange={(id) => onFilterChange('type', id as 'ALL' | ItemType)}
        items={[
          { id: 'ALL', label: 'All Listings' },
          { id: 'LOST', label: 'Lost Items' },
          { id: 'FOUND', label: 'Found Items' },
        ]}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search items by title, description, or campus area..."
              aria-label="Search listings"
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-uiu-navy placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uiu-orange/40 focus-visible:border-uiu-orange"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 md:w-52">
              <Select
                aria-label="Sort listings"
                value={currentSortValue}
                onChange={(e) => {
                  const [sortBy, sortOrder] = e.target.value.split(':') as [
                    ItemSortBy,
                    SortOrder,
                  ];
                  onSortChange(sortBy, sortOrder);
                }}
                options={SORT_OPTIONS}
              />
            </div>

            <Button
              variant="outline"
              className="md:hidden shrink-0"
              onClick={() => setDrawerOpen(true)}
              leftIcon={<Filter className="h-4 w-4" aria-hidden="true" />}
            >
              Filters
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </Button>

            {hasAnyFilter && (
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:inline-flex shrink-0"
                onClick={onClearFilters}
                leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {/* Desktop advanced filters */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-5 gap-3 pt-1 border-t border-slate-100">
          {renderFilterInputs()}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        side="right"
        title="Filter Listings"
      >
        <div className="space-y-4">
          {renderFilterInputs()}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                onClearFilters();
                setDrawerOpen(false);
              }}
            >
              Clear
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => setDrawerOpen(false)}
            >
              Apply
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
