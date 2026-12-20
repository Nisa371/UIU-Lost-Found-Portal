import type { IChatService } from '@/services/contracts';
import {
  getMockState,
  nextMockId,
  paginate,
  requireMockUser,
  simulateDelay,
  updateMockState,
} from '@/services/mock/mockDb';
import { buildChatThreadView } from '@/services/mock/seedData';
import {
  ApiError,
  type ChatMessage,
  type ChatThread,
  type CreateThreadInput,
  type PaginatedResponse,
  type SendMessageInput,
} from '@/types';

export const chatMockService: IChatService = {
  async getThreads(): Promise<ChatThread[]> {
    await simulateDelay();
    const user = requireMockUser();
    const state = getMockState();

    return state.threads
      .filter((t) => t.participantIds.includes(user.id))
      .map((t) => buildChatThreadView(t, state, user.id))
      .sort((a, b) =>
        (b.lastMessageAt ?? '').localeCompare(a.lastMessageAt ?? ''),
      );
  },

  async getOrCreateThread(input: CreateThreadInput): Promise<ChatThread> {
    await simulateDelay();
    const user = requireMockUser();
    let result!: ChatThread;

    updateMockState((state) => {
      const item = state.items.find((i) => i.id === input.itemId);
      if (!item) {
        throw new ApiError(404, 'ITEM_NOT_FOUND', 'Item not found.');
      }

      const claim = input.claimId
        ? state.claims.find((c) => c.id === input.claimId)
        : undefined;

      const otherUserId =
        item.reporter.id === user.id
          ? claim?.claimant.id
          : item.reporter.id;

      if (!otherUserId || otherUserId === user.id) {
        throw new ApiError(
          400,
          'INVALID_THREAD_PARTICIPANT',
          'Cannot start a conversation with yourself.',
        );
      }

      let thread = state.threads.find(
        (t) =>
          t.itemId === item.id &&
          t.participantIds.includes(user.id) &&
          t.participantIds.includes(otherUserId),
      );

      if (!thread) {
        thread = {
          id: nextMockId('thr'),
          itemId: item.id,
          claimId: input.claimId,
          participantIds: [user.id, otherUserId],
          createdAt: new Date().toISOString(),
        };
        state.threads.unshift(thread);
      }

      result = buildChatThreadView(thread, state, user.id);
    });

    return result;
  },

  async getMessages(
    threadId: string,
    params?: { page?: number; limit?: number },
  ): Promise<PaginatedResponse<ChatMessage>> {
    await simulateDelay();
    const user = requireMockUser();
    const state = getMockState();
    const thread = state.threads.find((t) => t.id === threadId);
    if (!thread) {
      throw new ApiError(404, 'THREAD_NOT_FOUND', 'Conversation not found.');
    }
    if (!thread.participantIds.includes(user.id) && user.role !== 'ADMIN') {
      throw new ApiError(403, 'FORBIDDEN', 'You cannot view this conversation.');
    }

    const sorted = state.messages
      .filter((m) => m.threadId === threadId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    return paginate(sorted, params?.page ?? 1, params?.limit ?? 50);
  },

  async sendMessage(
    threadId: string,
    input: SendMessageInput,
  ): Promise<ChatMessage> {
    await simulateDelay();
    const user = requireMockUser();
    const body = input.body.trim();
    if (!body) {
      throw new ApiError(400, 'EMPTY_MESSAGE', 'Message body cannot be empty.');
    }

    let message!: ChatMessage;
    updateMockState((state) => {
      const thread = state.threads.find((t) => t.id === threadId);
      if (!thread) {
        throw new ApiError(404, 'THREAD_NOT_FOUND', 'Conversation not found.');
      }
      if (!thread.participantIds.includes(user.id)) {
        throw new ApiError(403, 'FORBIDDEN', 'You are not a participant in this thread.');
      }

      message = {
        id: nextMockId('msg'),
        threadId,
        senderId: user.id,
        senderName: user.fullName,
        body,
        createdAt: new Date().toISOString(),
      };
      state.messages.push(message);
    });

    return structuredClone(message);
  },

  async markThreadRead(threadId: string): Promise<void> {
    await simulateDelay();
    const user = requireMockUser();
    const now = new Date().toISOString();

    updateMockState((state) => {
      const thread = state.threads.find((t) => t.id === threadId);
      if (!thread) {
        throw new ApiError(404, 'THREAD_NOT_FOUND', 'Conversation not found.');
      }
      if (!thread.participantIds.includes(user.id)) {
        return;
      }
      for (const message of state.messages) {
        if (
          message.threadId === threadId &&
          message.senderId !== user.id &&
          !message.readAt
        ) {
          message.readAt = now;
        }
      }
    });
  },
};
