import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type ShareLinks, type Video, type VideoListResponse } from '../models/video.model';

export interface VideoQueryParams {
  page?: number;
  limit?: number;
  query?: string;
  sortBy?: string;
  sortType?: 'asc' | 'desc';
  userId?: string;
  category?: string;
}

@Injectable({ providedIn: 'root' })
export class VideoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/videos`;

  getVideos(params: VideoQueryParams = {}): Observable<ApiResponse<VideoListResponse>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<ApiResponse<VideoListResponse>>(this.base, { params: httpParams });
  }

  getVideoById(videoId: string): Observable<ApiResponse<Video>> {
    return this.http.get<ApiResponse<Video>>(`${this.base}/${videoId}`);
  }

  publishVideo(formData: FormData): Observable<ApiResponse<Video>> {
    return this.http.post<ApiResponse<Video>>(this.base, formData);
  }

  updateVideo(videoId: string, formData: FormData): Observable<ApiResponse<Video>> {
    return this.http.patch<ApiResponse<Video>>(`${this.base}/${videoId}`, formData);
  }

  deleteVideo(videoId: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${videoId}`);
  }

  togglePublish(videoId: string): Observable<ApiResponse<Video>> {
    return this.http.patch<ApiResponse<Video>>(`${this.base}/toggle-publish/${videoId}`, {});
  }

  getShareLinks(videoId: string): Observable<ApiResponse<ShareLinks>> {
    return this.http.get<ApiResponse<ShareLinks>>(`${this.base}/${videoId}/share`);
  }
}
