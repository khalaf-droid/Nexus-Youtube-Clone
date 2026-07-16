import { type User } from './user.model';

export type NotificationType = 'SUBSCRIPTION' | 'COMMENT' | 'REPLY' | 'VIDEO' | 'LIKE' | 'SYSTEM';

export interface Notification {
  _id: string;
  recipient: string;
  sender: User;
  type: NotificationType;
  content: string;
  read: boolean;
  referenceId?: string;
  entityId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface NotificationListResponse {
  notifications: Notification[];
  totalResults: number;
  currentPage: number;
  totalPages: number;
  unreadCount?: number;
}
