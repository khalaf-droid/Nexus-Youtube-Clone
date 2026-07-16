import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type ChannelAnalytics, type ChannelProfile } from '../models/channel.model';
import { type User } from '../models/user.model';
import { type VideoListResponse } from '../models/video.model';

@Injectable({ providedIn: 'root' })
export class ChannelService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/channels`;

  getChannel(username: string): Observable<ApiResponse<ChannelProfile>> {
    return this.http.get<ApiResponse<ChannelProfile>>(`${this.base}/${username}`);
  }

  getChannelVideos(
    username: string,
    page = 1,
    limit = 12,
  ): Observable<ApiResponse<VideoListResponse>> {
    return this.http.get<ApiResponse<VideoListResponse>>(`${this.base}/${username}/videos`, {
      params: { page: String(page), limit: String(limit) },
    });
  }

  updateChannel(data: Partial<User>): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.base}/update`, data);
  }

  updateNotificationSettings(settings: Record<string, boolean>): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.base}/notification-settings`, settings);
  }

  getAnalyticsOverview(): Observable<ApiResponse<ChannelAnalytics>> {
    return this.http.get<ApiResponse<ChannelAnalytics>>(`${this.base}/analytics/overview`);
  }

  getAnalyticsDetails(
    channelId: string,
    startDate?: string,
    endDate?: string,
  ): Observable<ApiResponse<ChannelAnalytics>> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<ApiResponse<ChannelAnalytics>>(
      `${this.base}/analytics/details/${channelId}`,
      { params },
    );
  }
}
