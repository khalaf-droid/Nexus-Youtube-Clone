import { inject } from '@angular/core';
import { type ResolveFn } from '@angular/router';
import { type Observable } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { type User } from '../models/user.model';

export const currentUserResolver: ResolveFn<User | null> = ():
  Observable<User | null> | User | null => {
  const auth = inject(AuthService);

  // Return existing user if already loaded
  const existing = auth.currentUser();
  if (existing) return existing;

  // Otherwise load from API
  return auth.loadCurrentUser();
};
