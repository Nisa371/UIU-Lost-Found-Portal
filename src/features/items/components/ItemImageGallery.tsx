import { Package } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui';
import type { ItemImage } from '@/types';
import { cn } from '@/utils/cn';

export interface ItemImageGalleryProps {
  images: ItemImage[];
  title: string;
}

export function ItemImageGallery({ images, title }: ItemImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[safeIndex];

  return (
    <div className="space-y-3">
      <Card className="overflow-hidden">
        <div className="aspect-[16/10] w-full bg-slate-100 flex items-center justify-center overflow-hidden">
          {activeImage ? (
            <img
              src={activeImage.url}
              alt={activeImage.altText ?? title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <Package className="h-10 w-10" aria-hidden="true" />
              <span className="text-sm">No photos uploaded for this listing</span>
            </div>
          )}
        </div>
      </Card>

      {images.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {images.map((image, idx) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              aria-pressed={idx === safeIndex}
              className={cn(
                'h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors cursor-pointer',
                idx === safeIndex
                  ? 'border-uiu-orange'
                  : 'border-transparent opacity-75 hover:opacity-100',
              )}
            >
              <img
                src={image.thumbnailUrl ?? image.url}
                alt={image.altText ?? `${title} preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
