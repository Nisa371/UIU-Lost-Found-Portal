import type { User } from '@/types/auth';
import type { ClaimStatus } from '@/types/status';

export interface ChatThread {
  id: string;
  itemId: string;
  itemTitle: string;
  claimId?: string;
  claimStatus?: ClaimStatus;
  otherParticipant: Pick<User, 'id' | 'fullName' | 'department'>;
  lastMessagePreview?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
  readAt?: string;
}

export interface CreateThreadInput {
  itemId: string;
  claimId?: string;
}

export interface SendMessageInput {
  body: string;
}
