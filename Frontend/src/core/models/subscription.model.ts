import { type User } from './user.model';

export interface Subscription {
  _id: string;
  subscriber: User | string;
  channel: User | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubscriptionListResponse {
  subscriptions: {
    channelInfo?: User;
    subscriberInfo?: User;
    subscribedAt: string;
  }[];
  totalSubscriptions?: number;
  totalSubscribers?: number;
}
