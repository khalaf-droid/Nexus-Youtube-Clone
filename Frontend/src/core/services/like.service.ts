import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type User } from '../models/user.model';
import { type VideoListResponse } from '../models/video.model';

@Injectable({ providedIn: 'root' })
export class LikeService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/likes`;

  toggleVideoLike(videoId: string): Observable<ApiResponse<{ liked: boolean }>> {
    return this.http.post<ApiResponse<{ liked: boolean }>>(
      `${this.base}/toggle/video/${videoId}`,
      {},
    );
  }

  toggleCommentLike(commentId: string): Observable<ApiResponse<{ liked: boolean }>> {
    return this.http.post<ApiResponse<{ liked: boolean }>>(
      `${this.base}/toggle/comment/${commentId}`,
      {},
    );
  }

  getLikedVideos(page = 1, limit = 12): Observable<ApiResponse<VideoListResponse>> {
    return this.http.get<ApiResponse<VideoListResponse>>(`${this.base}/videos`, {
      params: { page: String(page), limit: String(limit) },
    });
  }

  getVideoLikers(videoId: string): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.base}/videos/${videoId}`);
  }
}
