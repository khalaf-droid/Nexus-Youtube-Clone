import { inject } from '@angular/core';
import { type ActivatedRouteSnapshot, type ResolveFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { type Playlist } from '../models/playlist.model';
import { PlaylistService } from '../services/playlist.service';

export const playlistResolver: ResolveFn<Playlist | null> = async (
  route: ActivatedRouteSnapshot,
) => {
  const playlistService = inject(PlaylistService);
  const router = inject(Router);
  const playlistId = route.paramMap.get('playlistId');

  if (!playlistId) {
    router.navigate(['/home']);
    return null;
  }

  try {
    const res = await firstValueFrom(playlistService.getPlaylistById(playlistId));
    return res.data;
  } catch {
    router.navigate(['/home']);
    return null;
  }
};
