import { MessageSquare } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/feedback';
import { Button, Card } from '@/components/ui';
import { ChatWindow } from '@/features/chat/components/ChatWindow';
import { ThreadList } from '@/features/chat/components/ThreadList';
import { useChatThreads } from '@/features/chat/hooks/useChat';
import { cn } from '@/utils/cn';

export function MessagesPage() {
  const { threadId } = useParams<{ threadId?: string }>();
  const navigate = useNavigate();
  const threadsQuery = useChatThreads(true);

  const threads = threadsQuery.data ?? [];
  const activeThread = threadId
    ? threads.find((t) => t.id === threadId)
    : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-uiu-navy">
          Handover Messages
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Coordinate safe item handover with finders and claimants across UIU campus.
        </p>
      </div>

      {threadsQuery.isLoading && <LoadingSkeleton variant="table" count={4} />}

      {threadsQuery.isError && (
        <ErrorState
          message="Could not load your conversations. Please try again."
          onRetry={() => void threadsQuery.refetch()}
        />
      )}

      {!threadsQuery.isLoading &&
        !threadsQuery.isError &&
        threads.length === 0 && (
          <EmptyState
            icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
            title="No conversations yet"
            description="When you start a chat from a listing or approved claim, your handover conversations will appear here."
            actionNode={
              <Link to="/portal/items">
                <Button size="sm">Browse Listings</Button>
              </Link>
            }
          />
        )}

      {!threadsQuery.isLoading &&
        !threadsQuery.isError &&
        threads.length > 0 && (
          <Card className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div
                className={cn(
                  'lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 max-h-[640px] overflow-y-auto',
                  activeThread ? 'hidden lg:block' : 'block',
                )}
              >
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Conversations ({threads.length})
                  </p>
                </div>
                <ThreadList
                  threads={threads}
                  activeThreadId={activeThread?.id}
                  onSelectThread={(id) => navigate(`/portal/messages/${id}`)}
                />
              </div>

              <div
                className={cn(
                  'lg:col-span-8',
                  activeThread ? 'block' : 'hidden lg:flex',
                )}
              >
                {activeThread ? (
                  <ChatWindow
                    thread={activeThread}
                    onBackToList={() => navigate('/portal/messages')}
                  />
                ) : (
                  <div className="flex h-[480px] w-full flex-col items-center justify-center p-8 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                      <MessageSquare className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-uiu-navy">
                      Select a conversation
                    </h3>
                    <p className="mt-1 max-w-xs text-sm text-slate-500">
                      Choose a thread from the left to view messages and arrange pickup.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        )}
    </div>
  );
}
