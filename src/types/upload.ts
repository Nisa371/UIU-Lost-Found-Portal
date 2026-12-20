export type UploadContext = 'item' | 'claim_proof';

export interface UploadedImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  sizeBytes: number;
}
