import { inject } from '@angular/core';
import { type ActivatedRouteSnapshot, type ResolveFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { type Video } from '../models/video.model';
import { VideoService } from '../services/video.service';

export const videoResolver: ResolveFn<Video | null> = async (route: ActivatedRouteSnapshot) => {
  const videoService = inject(VideoService);
  const router = inject(Router);
  const videoId = route.paramMap.get('videoId');

  if (!videoId) {
    router.navigate(['/home']);
    return null;
  }

  try {
    const res = await firstValueFrom(videoService.getVideoById(videoId));
    return res.data;
  } catch {
    router.navigate(['/home']);
    return null;
  }
};
