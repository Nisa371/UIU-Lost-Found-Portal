import {
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '@/components/feedback';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import type { Item } from '@/types';

export interface ModerationCardProps {
  item: Item;
  isApproving?: boolean;
  onApprove: (item: Item) => void;
  onReject: (item: Item) => void;
}

export function ModerationCard({
  item,
  isApproving = false,
  onApprove,
  onReject,
}: ModerationCardProps) {
  const thumb = item.images[0]?.thumbnailUrl ?? item.images[0]?.url;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          <div className="md:w-52 h-44 md:h-auto shrink-0 bg-slate-100 flex items-center justify-center overflow-hidden">
            {thumb ? (
              <img
                src={thumb}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <Package className="h-8 w-8 text-slate-400" aria-hidden="true" />
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 p-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={item.type === 'LOST' ? 'rose' : 'emerald'}
                  size="sm"
                >
                  {item.type === 'LOST' ? 'Lost' : 'Found'}
                </Badge>
                <Badge variant="neutral" size="sm">
                  {item.categoryName}
                </Badge>
                <StatusBadge kind="item" status={item.status} size="sm" />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-uiu-navy">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.type === 'LOST' ? 'Lost' : 'Found'} {item.dateOccurred}
                </span>
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.reporter.fullName}
                  {item.reporter.department ? ` (${item.reporter.department})` : ''}
                </span>
              </div>

              {item.verificationPrompt && (
                <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-950">
                  <ShieldCheck
                    className="h-4 w-4 text-blue-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p>
                    <strong>Verification Question:</strong>{' '}
                    {item.verificationPrompt}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Button
                variant="danger"
                size="sm"
                disabled={isApproving}
                onClick={() => onReject(item)}
                leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
              >
                Reject Post
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={isApproving}
                onClick={() => onApprove(item)}
                leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              >
                Approve Post
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
