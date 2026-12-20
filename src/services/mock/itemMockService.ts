import type { IItemService } from '@/services/contracts';
import {
  getMockCurrentUser,
  getMockState,
  nextMockId,
  paginate,
  requireMockUser,
  simulateDelay,
  toPublicFoundItem,
  updateMockState,
} from '@/services/mock/mockDb';
import {
  ApiError,
  type CreateItemInput,
  type Item,
  type ItemDetail,
  type ItemImage,
  type ItemQueryParams,
  type PaginatedResponse,
  type PublicFoundItem,
  type PublicFoundItemQueryParams,
  type UpdateItemInput,
} from '@/types';

const PUBLIC_ALLOWED_STATUSES = new Set(['APPROVED', 'CLAIM_IN_PROGRESS']);
const ACTIVE_CLAIM_STATUSES = new Set([
  'SUBMITTED',
  'UNDER_REVIEW',
  'INFO_REQUESTED',
  'APPROVED',
  'DISPUTED',
]);

export const itemMockService: IItemService = {
  async getPublicFoundItems(
    params?: PublicFoundItemQueryParams,
  ): Promise<PaginatedResponse<PublicFoundItem>> {
    await simulateDelay();
    const state = getMockState();
    const search = params?.search?.trim().toLowerCase();

    const filtered = state.items
      .filter(
        (item) =>
          item.type === 'FOUND' && PUBLIC_ALLOWED_STATUSES.has(item.status),
      )
      .filter((item) => {
        if (params?.categoryId && item.categoryId !== params.categoryId) {
          return false;
        }
        if (search) {
          const haystack = `${item.title} ${item.description} ${item.location} ${item.categoryName}`.toLowerCase();
          if (!haystack.includes(search)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toPublicFoundItem);

    return paginate(filtered, params?.page ?? 1, params?.limit ?? 12);
  },

  async getPublicFoundItemById(id: string): Promise<PublicFoundItem> {
    await simulateDelay();
    const state = getMockState();
    const item = state.items.find(
      (entry) =>
        entry.id === id &&
        entry.type === 'FOUND' &&
        PUBLIC_ALLOWED_STATUSES.has(entry.status),
    );
    if (!item) {
      throw new ApiError(404, 'ITEM_NOT_FOUND', 'Found item listing not found.');
    }
    return toPublicFoundItem(item);
  },

  async getItems(params?: ItemQueryParams): Promise<PaginatedResponse<Item>> {
    await simulateDelay();
    requireMockUser();
    const state = getMockState();
    const search = params?.search?.trim().toLowerCase();
    const location = params?.location?.trim().toLowerCase();

    const filtered = state.items.filter((item) => {
      if (params?.type && params.type !== 'ALL' && item.type !== params.type) {
        return false;
      }
      if (params?.categoryId && item.categoryId !== params.categoryId) {
        return false;
      }
      if (
        params?.status &&
        params.status !== 'ALL' &&
        item.status !== params.status
      ) {
        return false;
      }
      if (location && !item.location.toLowerCase().includes(location)) {
        return false;
      }
      if (params?.dateFrom && item.dateOccurred < params.dateFrom) {
        return false;
      }
      if (params?.dateTo && item.dateOccurred > params.dateTo) {
        return false;
      }
      if (search) {
        const haystack = `${item.title} ${item.description} ${item.location} ${item.categoryName}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const sortBy = params?.sortBy ?? 'createdAt';
    const sortDir = params?.sortOrder === 'asc' ? 1 : -1;

    filtered.sort((a, b) => {
      const valueA = a[sortBy] ?? '';
      const valueB = b[sortBy] ?? '';
      return valueA.localeCompare(valueB) * sortDir;
    });

    return paginate(filtered, params?.page ?? 1, params?.limit ?? 12);
  },

  async getItemById(id: string): Promise<ItemDetail> {
    await simulateDelay();
    const user = getMockCurrentUser();
    if (!user) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Please sign in to view item details.');
    }

    const state = getMockState();
    const item = state.items.find((entry) => entry.id === id);
    if (!item) {
      throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item listing not found.');
    }

    const activeClaim = state.claims.find(
      (claim) =>
        claim.itemId === item.id &&
        claim.claimant.id === user.id &&
        ACTIVE_CLAIM_STATUSES.has(claim.status),
    );

    return {
      ...item,
      isOwner: item.reporter.id === user.id,
      hasActiveClaim: Boolean(activeClaim),
      activeClaimId: activeClaim?.id,
    };
  },

  async getMyItems(): Promise<Item[]> {
    await simulateDelay();
    const user = requireMockUser();
    const state = getMockState();
    return state.items
      .filter((item) => item.reporter.id === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createItem(input: CreateItemInput): Promise<Item> {
    await simulateDelay();
    const user = requireMockUser();
    if (user.role === 'ADMIN') {
      throw new ApiError(
        403,
        'ADMIN_CANNOT_POST',
        'Administrators cannot submit lost or found item reports.',
      );
    }
    const now = new Date().toISOString();

    let created!: Item;
    updateMockState((state) => {
      const category = state.categories.find((c) => c.id === input.categoryId);
      if (!category) {
        throw new ApiError(400, 'INVALID_CATEGORY', 'Selected category does not exist.');
      }

      const images: ItemImage[] = (input.imageIds ?? [])
        .map((imgId) => state.uploadedImages[imgId])
        .filter((img): img is ItemImage => Boolean(img));
      for (const imgId of input.imageIds ?? []) {
        delete state.uploadedImages[imgId];
      }

      created = {
        id: nextMockId('itm'),
        type: input.type,
        title: input.title.trim(),
        description: input.description.trim(),
        categoryId: category.id,
        categoryName: category.name,
        location: input.location.trim(),
        dateOccurred: input.dateOccurred,
        images,
        verificationPrompt: input.verificationPrompt?.trim() || undefined,
        status: 'PENDING_APPROVAL',
        reporter: {
          id: user.id,
          fullName: user.fullName,
          department: user.department,
        },
        claimsCount: 0,
        createdAt: now,
        updatedAt: now,
      };

      state.items.unshift(created);
    });

    return structuredClone(created);
  },

  async updateItem(id: string, input: UpdateItemInput): Promise<Item> {
    await simulateDelay();
    const user = requireMockUser();
    let updated!: Item;

    updateMockState((state) => {
      const item = state.items.find((entry) => entry.id === id);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item not found.');
      }
      if (item.reporter.id !== user.id && user.role !== 'ADMIN') {
        throw new ApiError(403, 'FORBIDDEN', 'You can only update your own items.');
      }

      if (input.categoryId) {
        const category = state.categories.find((c) => c.id === input.categoryId);
        if (!category) {
          throw new ApiError(400, 'INVALID_CATEGORY', 'Selected category does not exist.');
        }
        item.categoryId = category.id;
        item.categoryName = category.name;
      }

      if (input.title !== undefined) item.title = input.title.trim();
      if (input.description !== undefined) item.description = input.description.trim();
      if (input.location !== undefined) item.location = input.location.trim();
      if (input.dateOccurred !== undefined) item.dateOccurred = input.dateOccurred;
      if (input.verificationPrompt !== undefined) {
        item.verificationPrompt = input.verificationPrompt.trim() || undefined;
      }
      if (input.imageIds !== undefined) {
        item.images = input.imageIds
          .map((imgId) => state.uploadedImages[imgId])
          .filter((img): img is ItemImage => Boolean(img));
      }

      item.updatedAt = new Date().toISOString();
      updated = structuredClone(item);
    });

    return updated;
  },

  async resolveLostItem(id: string): Promise<Item> {
    await simulateDelay();
    const user = requireMockUser();
    let resolved!: Item;

    updateMockState((state) => {
      const item = state.items.find((entry) => entry.id === id);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item not found.');
      }
      if (item.reporter.id !== user.id && user.role !== 'ADMIN') {
        throw new ApiError(
          403,
          'FORBIDDEN',
          'Only the item reporter or an Admin can mark this posting as resolved.',
        );
      }
      if (item.type !== 'LOST') {
        throw new ApiError(
          400,
          'ONLY_LOST_ITEMS_SELF_RESOLVABLE',
          'Found items are resolved through claim verification and handover confirmation.',
        );
      }
      if (item.status !== 'APPROVED') {
        throw new ApiError(
          409,
          'ITEM_NOT_RESOLVABLE',
          'Only approved lost item postings can be marked as resolved.',
        );
      }

      item.status = 'RESOLVED';
      item.updatedAt = new Date().toISOString();
      resolved = structuredClone(item);
    });

    return resolved;
  },

  async deleteItem(id: string): Promise<void> {
    await simulateDelay();
    const user = requireMockUser();

    updateMockState((state) => {
      const index = state.items.findIndex((entry) => entry.id === id);
      if (index === -1) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item not found.');
      }
      const item = state.items[index];
      if (item.reporter.id !== user.id && user.role !== 'ADMIN') {
        throw new ApiError(403, 'FORBIDDEN', 'You can only withdraw your own items.');
      }
      state.items.splice(index, 1);
    });
  },
};
