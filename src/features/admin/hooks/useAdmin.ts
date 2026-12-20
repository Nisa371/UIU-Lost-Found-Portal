import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService, categoryService } from '@/services';
import type {
  CreateCategoryInput,
  ModerateItemInput,
  ResolveDisputeInput,
  StatisticsQueryParams,
  UpdateCategoryInput,
} from '@/types';

export function usePendingModerationItems(page = 1, limit = 10, enabled = true) {
  return useQuery({
    queryKey: ['admin', 'pending-items', page, limit],
    queryFn: () => adminService.getPendingItems({ page, limit }),
    enabled,
  });
}

export function useModerateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      input,
    }: {
      itemId: string;
      input: ModerateItemInput;
    }) => adminService.moderateItem(itemId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['public-found-items'] });
    },
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['categories', 'admin'],
    queryFn: () => categoryService.getCategories({ includeInactive: true }),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCategoryInput) =>
      categoryService.createCategory(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateCategoryInput;
    }) => categoryService.updateCategory(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryService.deleteCategory(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
      void queryClient.invalidateQueries({ queryKey: ['public-categories'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useAdminDisputes(
  status?: 'OPEN' | 'RESOLVED',
  enabled = true,
) {
  return useQuery({
    queryKey: ['admin', 'disputes', status ?? 'ALL'],
    queryFn: () => adminService.getDisputes(status ? { status } : undefined),
    enabled,
  });
}

export function useResolveDispute() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      disputeId,
      input,
    }: {
      disputeId: string;
      input: ResolveDisputeInput;
    }) => adminService.resolveDispute(disputeId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['claims'] });
      void queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useAdminStatistics(params?: StatisticsQueryParams) {
  return useQuery({
    queryKey: ['admin', 'statistics', params ?? {}],
    queryFn: () => adminService.getStatistics(params),
  });
}

export function useAdminQueueCounts(enabled: boolean) {
  const pendingQuery = usePendingModerationItems(1, 1, enabled);
  const disputesQuery = useAdminDisputes('OPEN', enabled);

  return {
    pendingModerationCount: pendingQuery.data?.meta.totalItems ?? 0,
    openDisputesCount: disputesQuery.data?.length ?? 0,
  };
}
