import { useMutation, useQueryClient } from '@tanstack/react-query';
import { itemService, uploadService } from '@/services';
import type { CreateItemInput } from '@/types';

export interface CreateItemWithUploadsVariables {
  payload: Omit<CreateItemInput, 'imageIds'>;
  files: File[];
}

export function useCreateItemWithUploads() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ payload, files }: CreateItemWithUploadsVariables) => {
      const uploadedImages = await Promise.all(
        files.map((file) => uploadService.uploadImage(file, 'item')),
      );
      const imageIds = uploadedImages.map((img) => img.id);

      return itemService.createItem({
        ...payload,
        imageIds: imageIds.length > 0 ? imageIds : undefined,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['public-found-items'] });
    },
  });
}

export function useResolveLostItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => itemService.resolveLostItem(itemId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => itemService.deleteItem(itemId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['items'] });
      void queryClient.invalidateQueries({ queryKey: ['public-found-items'] });
    },
  });
}
