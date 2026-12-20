import type { ICategoryService } from '@/services/contracts';
import {
  getMockState,
  nextMockId,
  requireMockAdmin,
  simulateDelay,
  updateMockState,
} from '@/services/mock/mockDb';
import {
  ApiError,
  type Category,
  type CreateCategoryInput,
  type UpdateCategoryInput,
} from '@/types';

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function attachItemCounts(
  categories: Category[],
  items: Array<{ categoryId: string }>,
): Category[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
  }
  return categories.map((category) => ({
    ...category,
    itemCount: counts.get(category.id) ?? 0,
  }));
}

export const categoryMockService: ICategoryService = {
  async getPublicCategories(): Promise<Category[]> {
    await simulateDelay();
    const state = getMockState();
    return attachItemCounts(
      state.categories.filter((c) => c.isActive),
      state.items,
    );
  },

  async getCategories(options?: { includeInactive?: boolean }): Promise<Category[]> {
    await simulateDelay();
    const state = getMockState();
    const list = options?.includeInactive
      ? state.categories
      : state.categories.filter((c) => c.isActive);
    return attachItemCounts(list, state.items);
  },

  async createCategory(input: CreateCategoryInput): Promise<Category> {
    await simulateDelay();
    requireMockAdmin();
    const name = input.name.trim();
    if (!name) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Category name is required.');
    }
    const slug = (input.slug?.trim() || slugify(name)).toLowerCase();
    const now = new Date().toISOString();

    let created!: Category;
    updateMockState((state) => {
      const exists = state.categories.some(
        (c) => c.name.toLowerCase() === name.toLowerCase() || c.slug === slug,
      );
      if (exists) {
        throw new ApiError(
          409,
          'DUPLICATE_CATEGORY',
          'A category with this name or slug already exists.',
        );
      }
      created = {
        id: nextMockId('cat'),
        name,
        slug,
        description: input.description?.trim() || undefined,
        isActive: input.isActive ?? true,
        itemCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      state.categories.push(created);
    });

    return structuredClone(created);
  },

  async updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
    await simulateDelay();
    requireMockAdmin();
    let updated!: Category;

    updateMockState((state) => {
      const category = state.categories.find((c) => c.id === id);
      if (!category) {
        throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
      }

      if (input.name !== undefined) {
        const name = input.name.trim();
        const duplicate = state.categories.some(
          (c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase(),
        );
        if (duplicate) {
          throw new ApiError(
            409,
            'DUPLICATE_CATEGORY',
            'Another category already uses this name.',
          );
        }
        category.name = name;
        for (const item of state.items) {
          if (item.categoryId === id) {
            item.categoryName = name;
          }
        }
      }

      if (input.slug !== undefined) {
        category.slug = slugify(input.slug);
      }
      if (input.description !== undefined) {
        category.description = input.description.trim() || undefined;
      }
      if (input.isActive !== undefined) {
        category.isActive = input.isActive;
      }

      category.updatedAt = new Date().toISOString();
      updated = structuredClone({
        ...category,
        itemCount: state.items.filter((i) => i.categoryId === id).length,
      });
    });

    return updated;
  },

  async deleteCategory(id: string): Promise<void> {
    await simulateDelay();
    requireMockAdmin();

    updateMockState((state) => {
      const index = state.categories.findIndex((c) => c.id === id);
      if (index === -1) {
        throw new ApiError(404, 'CATEGORY_NOT_FOUND', 'Category not found.');
      }
      const inUse = state.items.some((item) => item.categoryId === id);
      if (inUse) {
        throw new ApiError(
          409,
          'CATEGORY_IN_USE',
          'Cannot delete a category that is currently assigned to items. Deactivate it instead.',
        );
      }
      state.categories.splice(index, 1);
    });
  },
};
