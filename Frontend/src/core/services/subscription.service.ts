import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type User } from '../models/user.model';
import { type VideoListResponse } from '../models/video.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/subscriptions`;

  toggleSubscription(channelId: string): Observable<ApiResponse<{ subscribed: boolean }>> {
    return this.http.post<ApiResponse<{ subscribed: boolean }>>(
      `${this.base}/toggle/${channelId}`,
      {},
    );
  }

  getSubscribedChannels(
    page = 1,
    limit = 20,
  ): Observable<ApiResponse<{ channels: User[]; totalResults: number }>> {
    return this.http.get<ApiResponse<{ channels: User[]; totalResults: number }>>(
      `${this.base}/user/channels`,
      {
        params: { page: String(page), limit: String(limit) },
      },
    );
  }

  getChannelSubscribers(
    page = 1,
    limit = 20,
  ): Observable<ApiResponse<{ subscribers: User[]; totalResults: number }>> {
    return this.http.get<ApiResponse<{ subscribers: User[]; totalResults: number }>>(
      `${this.base}/channel/subscribers`,
      {
        params: { page: String(page), limit: String(limit) },
      },
    );
  }

  getSubscriptionVideos(page = 1, limit = 12): Observable<ApiResponse<VideoListResponse>> {
    return this.http.get<ApiResponse<VideoListResponse>>(`${this.base}/videos`, {
      params: { page: String(page), limit: String(limit) },
    });
  }
}
