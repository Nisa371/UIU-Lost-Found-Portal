import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ITEM_STATUSES, type ItemStatus, type ItemType, type SortOrder } from '@/types';

export type ItemSortBy = 'createdAt' | 'dateOccurred' | 'title';

export interface ItemFilterState {
  type: 'ALL' | ItemType;
  search: string;
  categoryId: string;
  location: string;
  status: 'ALL' | ItemStatus;
  dateFrom: string;
  dateTo: string;
  sortBy: ItemSortBy;
  sortOrder: SortOrder;
  page: number;
}

const DEFAULT_SORT_BY: ItemSortBy = 'createdAt';
const DEFAULT_SORT_ORDER: SortOrder = 'desc';

function parseType(value: string | null): 'ALL' | ItemType {
  if (value === 'LOST' || value === 'FOUND') return value;
  return 'ALL';
}

function parseStatus(value: string | null): 'ALL' | ItemStatus {
  if (value && (ITEM_STATUSES as readonly string[]).includes(value)) {
    return value as ItemStatus;
  }
  return 'ALL';
}

function parseSortBy(value: string | null): ItemSortBy {
  if (value === 'dateOccurred' || value === 'title' || value === 'createdAt') {
    return value;
  }
  return DEFAULT_SORT_BY;
}

function parseSortOrder(value: string | null): SortOrder {
  return value === 'asc' ? 'asc' : DEFAULT_SORT_ORDER;
}

export function useItemFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<ItemFilterState>(() => {
    const rawPage = Number(searchParams.get('page') ?? '1');
    return {
      type: parseType(searchParams.get('type')),
      search: searchParams.get('search') ?? '',
      categoryId: searchParams.get('categoryId') ?? '',
      location: searchParams.get('location') ?? '',
      status: parseStatus(searchParams.get('status')),
      dateFrom: searchParams.get('dateFrom') ?? '',
      dateTo: searchParams.get('dateTo') ?? '',
      sortBy: parseSortBy(searchParams.get('sortBy')),
      sortOrder: parseSortOrder(searchParams.get('sortOrder')),
      page: Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1,
    };
  }, [searchParams]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.categoryId) count += 1;
    if (filters.status !== 'ALL') count += 1;
    if (filters.location) count += 1;
    if (filters.dateFrom) count += 1;
    if (filters.dateTo) count += 1;
    return count;
  }, [filters]);

  const setFilter = useCallback(
    <K extends keyof Omit<ItemFilterState, 'page'>>(
      key: K,
      value: ItemFilterState[K],
    ) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        const stringVal = String(value);
        const isDefault =
          !stringVal ||
          stringVal === 'ALL' ||
          (key === 'sortBy' && value === DEFAULT_SORT_BY) ||
          (key === 'sortOrder' && value === DEFAULT_SORT_ORDER);

        if (isDefault) {
          next.delete(key);
        } else {
          next.set(key, stringVal);
        }
        next.delete('page');
        return next;
      });
    },
    [setSearchParams],
  );

  const setSort = useCallback(
    (sortBy: ItemSortBy, sortOrder: SortOrder) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (sortBy === DEFAULT_SORT_BY) {
          next.delete('sortBy');
        } else {
          next.set('sortBy', sortBy);
        }
        if (sortOrder === DEFAULT_SORT_ORDER) {
          next.delete('sortOrder');
        } else {
          next.set('sortOrder', sortOrder);
        }
        next.delete('page');
        return next;
      });
    },
    [setSearchParams],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (nextPage <= 1) {
          next.delete('page');
        } else {
          next.set('page', String(nextPage));
        }
        return next;
      });
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  return {
    filters,
    activeFilterCount,
    setFilter,
    setSort,
    setPage,
    clearFilters,
  };
}
