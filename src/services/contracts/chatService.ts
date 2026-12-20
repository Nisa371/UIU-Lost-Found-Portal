import type {
  ChatMessage,
  ChatThread,
  CreateThreadInput,
  PaginatedResponse,
  SendMessageInput,
} from '@/types';

export interface IChatService {
  getThreads(): Promise<ChatThread[]>;
  getOrCreateThread(input: CreateThreadInput): Promise<ChatThread>;
  getMessages(
    threadId: string,
    params?: { page?: number; limit?: number },
  ): Promise<PaginatedResponse<ChatMessage>>;
  sendMessage(threadId: string, input: SendMessageInput): Promise<ChatMessage>;
  markThreadRead(threadId: string): Promise<void>;
}
