import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { type CanActivateFn, Router } from '@angular/router';
import { filter, map, switchMap, take } from 'rxjs';

import { AuthService } from './auth.service';

export const guestGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isRestoring$ = toObservable(authService.isRestoring);
  const isAuthenticated$ = toObservable(authService.isAuthenticated);

  return isRestoring$.pipe(
    filter((restoring) => !restoring),
    switchMap(() => isAuthenticated$),
    take(1),
    map((authenticated) => {
      if (authenticated) {
        const returnUrl =
          ((state.root.queryParams as Record<string, unknown>)['returnUrl'] as
            string | undefined) || '/';
        router.navigate([decodeURIComponent(returnUrl)]);
        return false;
      }
      return true;
    }),
  );
};
