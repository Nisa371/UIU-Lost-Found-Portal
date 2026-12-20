import { buildQueryString, httpRequest } from '@/services/api/httpClient';
import type { IItemService } from '@/services/contracts';
import type {
  CreateItemInput,
  Item,
  ItemDetail,
  ItemQueryParams,
  PaginatedResponse,
  PublicFoundItem,
  PublicFoundItemQueryParams,
  UpdateItemInput,
} from '@/types';

export const itemApiService: IItemService = {
  getPublicFoundItems(
    params?: PublicFoundItemQueryParams,
  ): Promise<PaginatedResponse<PublicFoundItem>> {
    const qs = buildQueryString(
      params ? { ...params } : undefined,
    );
    return httpRequest<PaginatedResponse<PublicFoundItem>>(
      `/public/found-items${qs}`,
      { skipAuth: true },
    );
  },

  getPublicFoundItemById(id: string): Promise<PublicFoundItem> {
    return httpRequest<PublicFoundItem>(
      `/public/found-items/${encodeURIComponent(id)}`,
      { skipAuth: true },
    );
  },

  getItems(params?: ItemQueryParams): Promise<PaginatedResponse<Item>> {
    const qs = buildQueryString(
      params ? { ...params } : undefined,
    );
    return httpRequest<PaginatedResponse<Item>>(`/items${qs}`);
  },

  getItemById(id: string): Promise<ItemDetail> {
    return httpRequest<ItemDetail>(`/items/${encodeURIComponent(id)}`);
  },

  getMyItems(): Promise<Item[]> {
    return httpRequest<Item[]>('/items/mine');
  },

  createItem(input: CreateItemInput): Promise<Item> {
    return httpRequest<Item>('/items', { method: 'POST', body: input });
  },

  updateItem(id: string, input: UpdateItemInput): Promise<Item> {
    return httpRequest<Item>(`/items/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: input,
    });
  },

  resolveLostItem(id: string): Promise<Item> {
    return httpRequest<Item>(`/items/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
    });
  },

  deleteItem(id: string): Promise<void> {
    return httpRequest<void>(`/items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
