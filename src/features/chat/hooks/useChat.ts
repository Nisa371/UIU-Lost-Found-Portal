import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService } from '@/services';
import type { CreateThreadInput } from '@/types';

export function useChatThreads(enabled = true) {
  return useQuery({
    queryKey: ['chat', 'threads'],
    queryFn: () => chatService.getThreads(),
    enabled,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  });
}

export function useUnreadMessagesCount(enabled = true): number {
  const threadsQuery = useChatThreads(enabled);
  return (threadsQuery.data ?? []).reduce(
    (sum, thread) => sum + thread.unreadCount,
    0,
  );
}

export function useChatMessages(threadId?: string) {
  return useQuery({
    queryKey: ['chat', 'messages', threadId],
    queryFn: () => chatService.getMessages(threadId!, { page: 1, limit: 100 }),
    enabled: Boolean(threadId),
    refetchInterval: 5_000,
    refetchIntervalInBackground: false,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ threadId, body }: { threadId: string; body: string }) =>
      chatService.sendMessage(threadId, { body }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ['chat', 'messages', variables.threadId],
      });
      void queryClient.invalidateQueries({ queryKey: ['chat', 'threads'] });
    },
  });
}

export function useMarkThreadRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (threadId: string) => chatService.markThreadRead(threadId),
    onSuccess: (_data, threadId) => {
      void queryClient.invalidateQueries({ queryKey: ['chat', 'threads'] });
      void queryClient.invalidateQueries({
        queryKey: ['chat', 'messages', threadId],
      });
    },
  });
}

export function useStartOrOpenChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateThreadInput) =>
      chatService.getOrCreateThread(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['chat', 'threads'] });
    },
  });
}
