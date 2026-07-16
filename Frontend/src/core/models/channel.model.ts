import { type User } from './user.model';

export interface ChannelProfile extends User {
  subscribersCount?: number;
  videosCount?: number;
  isSubscribed?: boolean;
}

export interface ChannelAnalytics {
  totalViews: number;
  totalSubscribers: number;
  totalVideos: number;
  totalLikes: number;
  totalComments: number;
  dailyStats?: DailyStat[];
}

export interface DailyStat {
  date: string;
  views: number;
  subscribersGained: number;
  likes: number;
}
