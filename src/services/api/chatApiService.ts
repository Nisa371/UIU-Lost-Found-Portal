import { buildQueryString, httpRequest } from '@/services/api/httpClient';
import type { IChatService } from '@/services/contracts';
import type {
  ChatMessage,
  ChatThread,
  CreateThreadInput,
  PaginatedResponse,
  SendMessageInput,
} from '@/types';

export const chatApiService: IChatService = {
  getThreads(): Promise<ChatThread[]> {
    return httpRequest<ChatThread[]>('/chat/threads');
  },

  getOrCreateThread(input: CreateThreadInput): Promise<ChatThread> {
    return httpRequest<ChatThread>('/chat/threads', {
      method: 'POST',
      body: input,
    });
  },

  getMessages(
    threadId: string,
    params?: { page?: number; limit?: number },
  ): Promise<PaginatedResponse<ChatMessage>> {
    const qs = buildQueryString(params ? { ...params } : undefined);
    return httpRequest<PaginatedResponse<ChatMessage>>(
      `/chat/threads/${encodeURIComponent(threadId)}/messages${qs}`,
    );
  },

  sendMessage(threadId: string, input: SendMessageInput): Promise<ChatMessage> {
    return httpRequest<ChatMessage>(
      `/chat/threads/${encodeURIComponent(threadId)}/messages`,
      { method: 'POST', body: input },
    );
  },

  markThreadRead(threadId: string): Promise<void> {
    return httpRequest<void>(
      `/chat/threads/${encodeURIComponent(threadId)}/read`,
      { method: 'PATCH' },
    );
  },
};
