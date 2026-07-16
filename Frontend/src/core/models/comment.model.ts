import { type User } from './user.model';

export interface Comment {
  _id: string;
  content: string;
  video: string;
  owner: User;
  parentComment?: string | null;
  likes?: number;
  repliesCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CommentListResponse {
  comments: Comment[];
  totalResults: number;
  currentPage: number;
  totalPages: number;
}
