import { Badge } from '@/components/ui/Badge';
import type { ClaimStatus, ItemStatus } from '@/types/status';
import { CLAIM_STATUS_META, ITEM_STATUS_META } from '@/utils/statusMaps';

export type StatusBadgeProps =
  | {
      kind: 'item';
      status: ItemStatus;
      size?: 'sm' | 'md';
      className?: string;
    }
  | {
      kind: 'claim';
      status: ClaimStatus;
      size?: 'sm' | 'md';
      className?: string;
    };

export function StatusBadge(props: StatusBadgeProps) {
  const meta =
    props.kind === 'item'
      ? ITEM_STATUS_META[props.status]
      : CLAIM_STATUS_META[props.status];

  return (
    <Badge
      variant={meta.variant}
      size={props.size ?? 'md'}
      dot
      dotClassName={meta.dotClass}
      className={props.className}
    >
      {meta.label}
    </Badge>
  );
}
