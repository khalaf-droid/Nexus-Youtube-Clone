import { type CloudinaryAsset } from './api.model';
import { type User } from './user.model';

export interface Video {
  _id: string;
  videoFile: CloudinaryAsset;
  thumbnail?: CloudinaryAsset;
  title: string;
  description: string;
  duration: number;
  views: number;
  likes: number;
  shares?: number;
  isPublished: boolean;
  owner: User | string;
  category: string;
  tags: string[];
  isLiked?: boolean;
  isSubscribed?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VideoListResponse {
  videos: Video[];
  totalResults: number;
  currentPage: number;
  totalPages: number;
}

export interface ShareLinks {
  facebook?: string;
  twitter?: string;
  whatsapp?: string;
  linkedin?: string;
  telegram?: string;
  reddit?: string;
  directLink?: string;
}
