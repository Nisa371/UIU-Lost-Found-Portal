import { httpRequest } from '@/services/api/httpClient';
import type { IUploadService } from '@/services/contracts';
import type { UploadContext, UploadedImage } from '@/types';

export const uploadApiService: IUploadService = {
  uploadImage(file: File, context: UploadContext): Promise<UploadedImage> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('context', context);
    return httpRequest<UploadedImage>('/uploads/images', {
      method: 'POST',
      body: formData,
    });
  },

  deleteImage(imageId: string): Promise<void> {
    return httpRequest<void>(`/uploads/images/${encodeURIComponent(imageId)}`, {
      method: 'DELETE',
    });
  },
};
