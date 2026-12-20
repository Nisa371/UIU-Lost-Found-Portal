import { buildQueryString, httpRequest } from '@/services/api/httpClient';
import type { ICategoryService } from '@/services/contracts';
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '@/types';

export const categoryApiService: ICategoryService = {
  getPublicCategories(): Promise<Category[]> {
    return httpRequest<Category[]>('/public/categories', { skipAuth: true });
  },

  getCategories(options?: { includeInactive?: boolean }): Promise<Category[]> {
    const qs = buildQueryString(
      options?.includeInactive ? { includeInactive: true } : undefined,
    );
    return httpRequest<Category[]>(`/categories${qs}`);
  },

  createCategory(input: CreateCategoryInput): Promise<Category> {
    return httpRequest<Category>('/admin/categories', {
      method: 'POST',
      body: input,
    });
  },

  updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
    return httpRequest<Category>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: input,
    });
  },

  deleteCategory(id: string): Promise<void> {
    return httpRequest<void>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
