import { type HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  if (environment.production) {
    return next(req);
  }

  const start = Date.now();
  console.group(`[HTTP] ${req.method} ${req.url}`);
  console.log('Request:', { headers: req.headers, body: req.body, params: req.params });

  return next(req).pipe(
    tap({
      next: (event) => {
        const elapsed = Date.now() - start;
        console.log(`Response (${elapsed}ms):`, event);
        console.groupEnd();
      },
      error: (error) => {
        const elapsed = Date.now() - start;
        console.error(`Error (${elapsed}ms):`, error);
        console.groupEnd();
      },
    }),
  );
};
