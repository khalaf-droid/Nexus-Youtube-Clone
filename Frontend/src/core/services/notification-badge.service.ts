import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NotificationBadgeService {
  readonly unreadCount = signal(0);

  setCount(count: number): void {
    this.unreadCount.set(count);
  }

  decrement(): void {
    this.unreadCount.update((n) => Math.max(0, n - 1));
  }

  clear(): void {
    this.unreadCount.set(0);
  }
}
