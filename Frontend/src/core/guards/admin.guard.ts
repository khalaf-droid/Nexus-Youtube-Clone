import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const user = auth.currentUser();

  if (!user) {
    router.navigate(['/login'], { queryParams: { returnUrl: '/admin' } });
    return false;
  }

  if (user.isAdmin) {
    return true;
  }

  // If the user is authenticated but not an admin, redirect to home
  router.navigate(['/']);
  return false;
};
