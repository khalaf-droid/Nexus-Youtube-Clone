import { type ErrorHandler, inject, Injectable, signal } from '@angular/core';

import { ToastService } from './toast.service';

export interface AppError {
  message: string;
  code?: string | number;
  timestamp: Date;
  context?: string;
}

@Injectable({ providedIn: 'root' })
export class ErrorService implements ErrorHandler {
  private readonly toast = inject(ToastService);
  readonly lastError = signal<AppError | null>(null);
  readonly errors = signal<AppError[]>([]);

  handleError(error: unknown): void {
    const appError = this.normalizeError(error);
    this.lastError.set(appError);
    this.errors.update((list) => [...list.slice(-19), appError]); // keep last 20
    console.error('[ErrorService]', error);
    this.toast.error(appError.message);
  }

  clearErrors(): void {
    this.lastError.set(null);
    this.errors.set([]);
  }

  private normalizeError(error: unknown): AppError {
    if (error instanceof Error) {
      return {
        message: error.message || 'An unexpected error occurred',
        timestamp: new Date(),
      };
    }
    if (typeof error === 'string') {
      return { message: error, timestamp: new Date() };
    }
    if (error && typeof error === 'object' && 'message' in error) {
      return {
        message: String((error as Record<string, unknown>)['message']),
        code: (error as Record<string, unknown>)['status'] as number | undefined,
        timestamp: new Date(),
      };
    }
    return { message: 'An unexpected error occurred', timestamp: new Date() };
  }
}
