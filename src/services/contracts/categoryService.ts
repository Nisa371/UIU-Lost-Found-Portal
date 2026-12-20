import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '@/types';

export interface ICategoryService {
  getPublicCategories(): Promise<Category[]>;
  getCategories(options?: { includeInactive?: boolean }): Promise<Category[]>;
  createCategory(input: CreateCategoryInput): Promise<Category>;
  updateCategory(id: string, input: UpdateCategoryInput): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
}
