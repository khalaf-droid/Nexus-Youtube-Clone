import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

export const searchRedirectGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  const queryParams = state.root.queryParams as Record<string, string>;
  const query = queryParams['query'];

  if (!query || query.trim() === '') {
    router.navigate(['/']);
    return false;
  }

  return true;
};
