import { type Comment } from './comment.model';
import { type User } from './user.model';
import { type Video } from './video.model';

export interface Like {
  _id: string;
  video?: Video | string;
  comment?: Comment | string;
  likedBy: User | string;
  createdAt?: string;
  updatedAt?: string;
}
