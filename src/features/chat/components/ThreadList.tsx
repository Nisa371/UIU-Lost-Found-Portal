import { StatusBadge } from '@/components/feedback';
import type { ChatThread } from '@/types';
import { cn } from '@/utils/cn';

export interface ThreadListProps {
  threads: ChatThread[];
  activeThreadId?: string;
  onSelectThread: (threadId: string) => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function formatShortTimestamp(iso?: string): string {
  if (!iso) return '';
  return iso.slice(5, 10);
}

export function ThreadList({
  threads,
  activeThreadId,
  onSelectThread,
}: ThreadListProps) {
  return (
    <ul className="divide-y divide-slate-200" aria-label="Conversation list">
      {threads.map((thread) => {
        const isActive = thread.id === activeThreadId;
        return (
          <li key={thread.id}>
            <button
              type="button"
              onClick={() => onSelectThread(thread.id)}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'flex w-full items-start gap-3 p-4 text-left transition-colors cursor-pointer',
                isActive
                  ? 'bg-uiu-orange-light/70'
                  : 'bg-white hover:bg-slate-50',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  isActive
                    ? 'bg-uiu-orange text-white'
                    : 'bg-uiu-navy text-white',
                )}
              >
                {getInitials(thread.otherParticipant.fullName)}
              </span>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-uiu-navy">
                    {thread.otherParticipant.fullName}
                  </p>
                  <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {formatShortTimestamp(thread.lastMessageAt)}
                  </span>
                </div>

                <p className="truncate text-xs font-medium text-uiu-orange-hover">
                  {thread.itemTitle}
                </p>

                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-slate-500">
                    {thread.lastMessagePreview ?? 'No messages yet'}
                  </p>
                  {thread.unreadCount > 0 && (
                    <span
                      aria-label={`${thread.unreadCount} unread in ${thread.itemTitle}`}
                      className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums"
                    >
                      {thread.unreadCount}
                    </span>
                  )}
                </div>

                {thread.claimStatus && (
                  <div className="pt-0.5">
                    <StatusBadge kind="claim" status={thread.claimStatus} size="sm" />
                  </div>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
