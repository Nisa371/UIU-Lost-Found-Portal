import type { UploadContext, UploadedImage } from '@/types';

export interface IUploadService {
  uploadImage(file: File, context: UploadContext): Promise<UploadedImage>;
  deleteImage(imageId: string): Promise<void>;
}
