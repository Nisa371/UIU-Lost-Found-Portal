import { MessageSquare } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/feedback';
import { MessageBubble } from '@/features/chat/components/MessageBubble';
import { MessageComposer } from '@/features/chat/components/MessageComposer';
import { ThreadContextHeader } from '@/features/chat/components/ThreadContextHeader';
import {
  useChatMessages,
  useMarkThreadRead,
  useSendMessage,
} from '@/features/chat/hooks/useChat';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { ChatThread } from '@/types';

export interface ChatWindowProps {
  thread: ChatThread;
  onBackToList?: () => void;
}

export function ChatWindow({ thread, onBackToList }: ChatWindowProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const messagesQuery = useChatMessages(thread.id);
  const sendMutation = useSendMessage();
  const markReadMutation = useMarkThreadRead();
  const lastMarkedRef = useRef<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const messages = useMemo(
    () => messagesQuery.data?.data ?? [],
    [messagesQuery.data],
  );

  // Mark thread read when opening or receiving new unread messages
  useEffect(() => {
    if (thread.unreadCount <= 0) return;
    const markKey = `${thread.id}:${thread.unreadCount}`;
    if (lastMarkedRef.current === markKey) return;
    lastMarkedRef.current = markKey;
    markReadMutation.mutate(thread.id);
  }, [thread.id, thread.unreadCount, markReadMutation]);

  useEffect(() => {
    if (typeof endRef.current?.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, thread.id]);

  const handleSend = async (body: string) => {
    try {
      await sendMutation.mutateAsync({ threadId: thread.id, body });
    } catch {
      showToast({
        title: 'Message not sent',
        message: 'Could not send your message. Please try again.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="flex h-[600px] lg:h-[640px] flex-col bg-slate-50">
      <ThreadContextHeader thread={thread} onBackToList={onBackToList} />

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messagesQuery.isLoading && <LoadingSkeleton variant="line" count={5} />}

        {messagesQuery.isError && (
          <ErrorState
            message="Could not load conversation messages."
            onRetry={() => void messagesQuery.refetch()}
          />
        )}

        {!messagesQuery.isLoading &&
          !messagesQuery.isError &&
          messages.length === 0 && (
            <div className="py-10">
              <EmptyState
                icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
                title="Start the conversation"
                description="Send a message to coordinate a safe pickup time and campus location."
              />
            </div>
          )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === user?.id}
          />
        ))}
        <div ref={endRef} />
      </div>

      <MessageComposer
        onSend={handleSend}
        isSending={sendMutation.isPending}
      />
    </div>
  );
}
