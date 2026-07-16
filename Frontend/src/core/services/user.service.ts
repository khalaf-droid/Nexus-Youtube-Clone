import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type User } from '../models/user.model';
import { type VideoListResponse } from '../models/video.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/users`;

  getCurrentUser(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.base}/current-user`);
  }

  getChannelByUsername(username: string): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.base}/c/${username}`);
  }

  updateAccount(data: { fullName?: string; email?: string }): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.base}/update-account`, data);
  }

  changePassword(data: {
    oldPassword: string;
    newPassword: string;
  }): Observable<ApiResponse<null>> {
    return this.http.patch<ApiResponse<null>>(`${this.base}/change-password`, data);
  }

  updateAvatar(formData: FormData): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.base}/avatar`, formData);
  }

  updateCoverImage(formData: FormData): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.base}/cover-image`, formData);
  }

  deleteAvatar(): Observable<ApiResponse<User>> {
    return this.http.delete<ApiResponse<User>>(`${this.base}/avatar`);
  }

  deleteCoverImage(): Observable<ApiResponse<User>> {
    return this.http.delete<ApiResponse<User>>(`${this.base}/cover-image`);
  }

  getWatchHistory(page = 1, limit = 12): Observable<ApiResponse<VideoListResponse>> {
    return this.http.get<ApiResponse<VideoListResponse>>(`${this.base}/history`, {
      params: { page: String(page), limit: String(limit) },
    });
  }

  removeFromWatchHistory(videoId: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/history/${videoId}`);
  }

  clearWatchHistory(): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/history`);
  }
}
