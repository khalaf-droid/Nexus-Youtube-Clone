import { inject } from '@angular/core';
import { type ActivatedRouteSnapshot, type ResolveFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { ChannelService } from '../services/channel.service';

export const channelResolver: ResolveFn<unknown> = async (route: ActivatedRouteSnapshot) => {
  const channelService = inject(ChannelService);
  const router = inject(Router);
  const username = route.paramMap.get('username');

  if (!username) {
    router.navigate(['/home']);
    return null;
  }

  try {
    const res = await firstValueFrom(channelService.getChannel(username));
    return res.data;
  } catch {
    router.navigate(['/home']);
    return null;
  }
};
