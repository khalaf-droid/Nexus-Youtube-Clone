import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { retry, timer } from 'rxjs';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

const RETRYABLE_STATUS_CODES = [0, 408, 429, 500, 502, 503, 504];

export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  // Don't retry mutations (POST, PUT, DELETE, PATCH) or auth endpoints
  const isSafe = req.method === 'GET';
  if (!isSafe) {
    return next(req);
  }

  return next(req).pipe(
    retry({
      count: MAX_RETRIES,
      delay: (error, retryCount) => {
        if (error instanceof HttpErrorResponse && RETRYABLE_STATUS_CODES.includes(error.status)) {
          const delay = RETRY_DELAY_MS * Math.pow(2, retryCount - 1); // exponential backoff
          console.warn(
            `[RetryInterceptor] Retrying request (attempt ${retryCount}/${MAX_RETRIES}) in ${delay}ms`,
          );
          return timer(delay);
        }
        throw error;
      },
    }),
  );
};
