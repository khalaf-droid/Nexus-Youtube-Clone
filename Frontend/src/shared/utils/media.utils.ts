import { type User } from '../../core/models/user.model';
import { type Video } from '../../core/models/video.model';

export function getAvatarUrl(user?: User | null): string {
  return user?.avatar?.url ?? '';
}

export function getCoverUrl(user?: User | null): string {
  return user?.coverImage?.url ?? '';
}

export function getThumbnailUrl(video?: Video | null): string {
  return video?.thumbnail?.url ?? '';
}

export function getVideoUrl(video?: Video | null): string {
  return video?.videoFile?.url ?? '';
}

export function getOwner(video: Video): User | null {
  return typeof video.owner === 'object' ? video.owner : null;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
