import { type HttpInterceptorFn } from '@angular/common/http';

let requestCounter = 0;

export const requestIdInterceptor: HttpInterceptorFn = (req, next) => {
  const requestId = `nexus-${Date.now()}-${++requestCounter}`;
  const cloned = req.clone({
    setHeaders: {
      'X-Request-ID': requestId,
    },
  });
  return next(cloned);
};
