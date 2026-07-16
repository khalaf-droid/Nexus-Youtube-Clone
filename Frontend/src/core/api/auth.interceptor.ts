import { type HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { catchError, finalize, switchMap, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { AuthStateService } from '../auth/auth.state';
import { LoadingService } from '../services/loading.service';
import { ToastService } from '../services/toast.service';

let isRefreshing = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authState = inject(AuthStateService);
  const loading = inject(LoadingService);
  const toast = inject(ToastService);
  const injector = inject(Injector);

  const token = authState.accessToken();
  const authReq = req.clone({
    withCredentials: true,
    setHeaders: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const skipLoading = req.url.includes('/refresh-token');

  if (!skipLoading) {
    loading.show();
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (
        error.status === 401 &&
        !req.url.includes('/login') &&
        !req.url.includes('/register') &&
        !req.url.includes('/refresh-token')
      ) {
        const isLoggedIn = localStorage.getItem('nexus_logged_in') === 'true';
        if (isLoggedIn && !isRefreshing) {
          isRefreshing = true;
          const auth = injector.get(AuthService);
          return auth.refreshAccessToken().pipe(
            switchMap((newToken: string | null) => {
              isRefreshing = false;
              if (newToken) {
                const retry = req.clone({
                  withCredentials: true,
                  setHeaders: { Authorization: `Bearer ${newToken}` },
                });
                return next(retry);
              }
              return throwError(() => error);
            }),
          );
        }
      }

      const message = error.error?.message || error.message || 'Something went wrong';
      if (error.status >= 400 && !req.url.includes('/logout')) {
        toast.error(message);
      }
      return throwError(() => error);
    }),
    finalize(() => {
      if (!skipLoading) {
        loading.hide();
      }
    }),
  );
};
