import type { ChatMessage } from '@/types';
import { cn } from '@/utils/cn';

export interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(11, 16);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={cn('flex flex-col', isOwn ? 'items-end' : 'items-start')}>
      {!isOwn && (
        <span className="mb-1 px-1 text-[11px] font-medium text-slate-500">
          {message.senderName}
        </span>
      )}
      <div
        className={cn(
          'max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-xs',
          isOwn
            ? 'rounded-br-sm bg-uiu-orange text-white'
            : 'rounded-bl-sm border border-slate-200 bg-white text-uiu-navy',
        )}
      >
        <p className="whitespace-pre-wrap break-words leading-relaxed">
          {message.body}
        </p>
      </div>
      <div className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-slate-400">
        <span>{formatMessageTime(message.createdAt)}</span>
        {isOwn && message.readAt && (
          <span className="font-medium text-emerald-600">Read</span>
        )}
      </div>
    </div>
  );
}
