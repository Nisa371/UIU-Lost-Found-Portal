import type { SortOrder } from '@/types/api';
import type { User } from '@/types/auth';
import type { Category } from '@/types/category';
import type { ItemStatus } from '@/types/status';

export type ItemType = 'LOST' | 'FOUND';

export interface ItemImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  altText?: string;
}

export interface PublicFoundItem {
  id: string;
  title: string;
  category: Pick<Category, 'id' | 'name'>;
  generalLocation: string;
  dateFound: string;
  summary: string;
  thumbnailUrl?: string;
  status: 'APPROVED' | 'CLAIM_IN_PROGRESS';
}

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  location: string;
  dateOccurred: string;
  images: ItemImage[];
  verificationPrompt?: string;
  status: ItemStatus;
  rejectionReason?: string;
  reporter: Pick<User, 'id' | 'fullName' | 'department'>;
  claimsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ItemDetail extends Item {
  isOwner: boolean;
  hasActiveClaim: boolean;
  activeClaimId?: string;
}

export interface PublicFoundItemQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
}

export interface ItemQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: ItemType | 'ALL';
  categoryId?: string;
  location?: string;
  status?: ItemStatus | 'ALL';
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'dateOccurred' | 'title';
  sortOrder?: SortOrder;
}

export interface CreateItemInput {
  type: ItemType;
  title: string;
  categoryId: string;
  description: string;
  location: string;
  dateOccurred: string;
  imageIds?: string[];
  verificationPrompt?: string;
}

export type UpdateItemInput = Partial<CreateItemInput>;
