import { Calendar, FileCheck2, MapPin, Package, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/feedback';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import type { Item } from '@/types';

export interface ItemCardProps {
  item: Item;
}

export function ItemCard({ item }: ItemCardProps) {
  const thumb = item.images[0]?.thumbnailUrl ?? item.images[0]?.url;

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="aspect-video w-full bg-slate-100 overflow-hidden relative">
        {thumb ? (
          <img
            src={thumb}
            alt={item.images[0]?.altText ?? item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 text-slate-400">
            <Package className="h-7 w-7" aria-hidden="true" />
            <span className="text-xs">No image attached</span>
          </div>
        )}
        <div className="absolute top-2.5 left-2.5">
          <Badge
            variant={item.type === 'LOST' ? 'rose' : 'emerald'}
            size="sm"
          >
            {item.type === 'LOST' ? 'Lost' : 'Found'}
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="neutral" size="sm">
            {item.categoryName}
          </Badge>
          <StatusBadge kind="item" status={item.status} size="sm" />
        </div>

        <h3 className="font-semibold text-uiu-navy leading-snug line-clamp-1">
          {item.title}
        </h3>

        <p className="text-sm text-slate-600 line-clamp-2 flex-1">
          {item.description}
        </p>

        <div className="space-y-1 text-xs text-slate-500 pt-1 border-t border-slate-100">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.location}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {item.type === 'LOST' ? 'Lost' : 'Found'} {item.dateOccurred}
            </span>
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 min-w-0">
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {item.reporter.fullName}
                {item.reporter.department ? ` (${item.reporter.department})` : ''}
              </span>
            </span>
            {item.claimsCount > 0 && (
              <span className="inline-flex items-center gap-1 shrink-0 font-medium text-blue-700">
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                {item.claimsCount}
              </span>
            )}
          </p>
        </div>

        <Link to={`/portal/items/${item.id}`} className="pt-1">
          <Button variant="outline" size="sm" fullWidth>
            View Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
