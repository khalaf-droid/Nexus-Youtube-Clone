import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type NotificationListResponse } from '../models/notification.model';

import { NotificationBadgeService } from './notification-badge.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly badge = inject(NotificationBadgeService);
  private readonly base = `${environment.apiBaseUrl}/notifications`;

  getNotifications(page = 1, limit = 20): Observable<ApiResponse<NotificationListResponse>> {
    return this.http
      .get<ApiResponse<NotificationListResponse>>(this.base, {
        params: { page: String(page), limit: String(limit) },
      })
      .pipe(
        tap((res) => {
          if (res.data.unreadCount !== undefined) {
            this.badge.setCount(res.data.unreadCount);
          } else {
            const unread = res.data.notifications?.filter((n) => !n.read).length ?? 0;
            this.badge.setCount(unread);
          }
        }),
      );
  }

  private pollingInterval: any;

  startPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
    // Fetch initial count
    this.fetchUnreadCount();
    // Poll every 30 seconds
    this.pollingInterval = setInterval(() => {
      this.fetchUnreadCount();
    }, 30000);
  }

  stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  private fetchUnreadCount(): void {
    // We can just fetch page 1 limit 1 to get the unreadCount from the backend response
    this.http
      .get<ApiResponse<NotificationListResponse>>(this.base, {
        params: { page: '1', limit: '1' },
      })
      .subscribe({
        next: (res) => {
          if (res.data.unreadCount !== undefined) {
            this.badge.setCount(res.data.unreadCount);
          }
        },
      });
  }

  markAllRead(): Observable<ApiResponse<null>> {
    return this.http
      .patch<ApiResponse<null>>(`${this.base}/mark-all-read`, {})
      .pipe(tap(() => this.badge.clear()));
  }

  markAsRead(notificationId: string): Observable<ApiResponse<null>> {
    return this.http
      .patch<ApiResponse<null>>(`${this.base}/${notificationId}`, {})
      .pipe(tap(() => this.badge.decrement()));
  }

  deleteNotification(notificationId: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${notificationId}`);
  }
}
