import { type CloudinaryAsset } from './api.model';

export interface NotificationSettings {
  emailNotification: boolean;
  subscriptionActivity: boolean;
  commentActivity: boolean;
}

export interface SocialLinks {
  x?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  fullName: string;
  avatar?: CloudinaryAsset;
  coverImage?: CloudinaryAsset;
  channelDescription?: string;
  channelTags?: string[];
  socialLinks?: SocialLinks;
  notificationSettings?: NotificationSettings;
  isVerified?: boolean;
  isAdmin?: boolean;
  isSuspended?: boolean;
  isBanned?: boolean;
  subscriberCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
