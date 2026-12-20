import { env } from '@/config/env';
import { adminApiService } from '@/services/api/adminApiService';
import { authApiService } from '@/services/api/authApiService';
import { categoryApiService } from '@/services/api/categoryApiService';
import { chatApiService } from '@/services/api/chatApiService';
import { claimApiService } from '@/services/api/claimApiService';
import { itemApiService } from '@/services/api/itemApiService';
import { uploadApiService } from '@/services/api/uploadApiService';
import type {
  IAdminService,
  IAuthService,
  ICategoryService,
  IChatService,
  IClaimService,
  IItemService,
  IUploadService,
} from '@/services/contracts';
import { adminMockService } from '@/services/mock/adminMockService';
import { authMockService } from '@/services/mock/authMockService';
import { categoryMockService } from '@/services/mock/categoryMockService';
import { chatMockService } from '@/services/mock/chatMockService';
import { claimMockService } from '@/services/mock/claimMockService';
import { itemMockService } from '@/services/mock/itemMockService';
import { uploadMockService } from '@/services/mock/uploadMockService';

export const authService: IAuthService = env.isMockMode
  ? authMockService
  : authApiService;

export const itemService: IItemService = env.isMockMode
  ? itemMockService
  : itemApiService;

export const categoryService: ICategoryService = env.isMockMode
  ? categoryMockService
  : categoryApiService;

export const claimService: IClaimService = env.isMockMode
  ? claimMockService
  : claimApiService;

export const chatService: IChatService = env.isMockMode
  ? chatMockService
  : chatApiService;

export const uploadService: IUploadService = env.isMockMode
  ? uploadMockService
  : uploadApiService;

export const adminService: IAdminService = env.isMockMode
  ? adminMockService
  : adminApiService;
