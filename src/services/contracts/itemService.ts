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

export interface IItemService {
  getPublicFoundItems(
    params?: PublicFoundItemQueryParams,
  ): Promise<PaginatedResponse<PublicFoundItem>>;
  getPublicFoundItemById(id: string): Promise<PublicFoundItem>;
  getItems(params?: ItemQueryParams): Promise<PaginatedResponse<Item>>;
  getItemById(id: string): Promise<ItemDetail>;
  getMyItems(): Promise<Item[]>;
  createItem(input: CreateItemInput): Promise<Item>;
  updateItem(id: string, input: UpdateItemInput): Promise<Item>;
  resolveLostItem(id: string): Promise<Item>;
  deleteItem(id: string): Promise<void>;
}
