import { type User } from './user.model';
import { type Video } from './video.model';

export interface Playlist {
  _id: string;
  name: string;
  description?: string;
  videos: Video[] | string[];
  owner: User | string;
  isPublic: boolean;
  createdAt?: string;
  updatedAt?: string;
}
