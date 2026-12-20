import type { IUploadService } from '@/services/contracts';
import {
  nextMockId,
  requireMockUser,
  simulateDelay,
  updateMockState,
} from '@/services/mock/mockDb';
import { ApiError, type UploadContext, type UploadedImage } from '@/types';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const COMPRESS_THRESHOLD_BYTES = 150_000;

function makePreviewSvg(filename: string, context: UploadContext): string {
  const safeName = filename.slice(0, 28).replace(/[<>&"']/g, '');
  const bg = context === 'claim_proof' ? '#1E293B' : '#FFF4EC';
  const fg = context === 'claim_proof' ? '#F8FAFC' : '#0F172A';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="${bg}"/><text x="320" y="195" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="24" font-weight="600" fill="${fg}">${safeName}</text><text x="320" y="232" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="14" fill="${fg}" fill-opacity="0.65">Uploaded (${context})</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data URL.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('File read error.'));
    reader.readAsDataURL(file);
  });
}

function isJsdomEnvironment(): boolean {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
}

function compressImageDataUrl(
  dataUrl: string,
  maxDim = 1000,
  quality = 0.82,
): Promise<string> {
  if (
    isJsdomEnvironment() ||
    typeof Image === 'undefined' ||
    typeof document === 'undefined'
  ) {
    return Promise.resolve(dataUrl);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function createImageUrl(
  file: File,
  context: UploadContext,
): Promise<string> {
  if (typeof FileReader === 'undefined') {
    return makePreviewSvg(file.name, context);
  }

  try {
    const rawDataUrl = await readFileAsDataUrl(file);
    if (file.size > COMPRESS_THRESHOLD_BYTES && !isJsdomEnvironment()) {
      return await compressImageDataUrl(rawDataUrl);
    }
    return rawDataUrl;
  } catch {
    return makePreviewSvg(file.name, context);
  }
}

export const uploadMockService: IUploadService = {
  async uploadImage(file: File, context: UploadContext): Promise<UploadedImage> {
    await simulateDelay();
    requireMockUser();

    if (!ALLOWED_TYPES.has(file.type)) {
      throw new ApiError(
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'Only JPG, PNG, and WebP images are supported.',
      );
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new ApiError(
        413,
        'FILE_TOO_LARGE',
        'Image size must not exceed 5 MB.',
      );
    }

    const id = nextMockId('img');
    const url = await createImageUrl(file, context);
    const uploaded: UploadedImage = {
      id,
      url,
      thumbnailUrl: url,
      mimeType: file.type,
      sizeBytes: file.size,
    };

    updateMockState((state) => {
      state.uploadedImages[id] = {
        id,
        url,
        thumbnailUrl: url,
        altText: file.name,
      };
    });

    return uploaded;
  },

  async deleteImage(imageId: string): Promise<void> {
    await simulateDelay();
    requireMockUser();
    updateMockState((state) => {
      delete state.uploadedImages[imageId];
    });
  },
};
