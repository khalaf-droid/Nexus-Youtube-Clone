import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type Playlist } from '../models/playlist.model';

@Injectable({ providedIn: 'root' })
export class PlaylistService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/playlists`;

  createPlaylist(data: {
    name: string;
    description?: string;
    isPublic?: boolean;
  }): Observable<ApiResponse<Playlist>> {
    return this.http.post<ApiResponse<Playlist>>(this.base, data);
  }

  getUserPlaylists(): Observable<ApiResponse<Playlist[]>> {
    return this.http.get<ApiResponse<Playlist[]>>(`${this.base}/user`);
  }

  getPlaylistsByUserId(userId: string): Observable<ApiResponse<Playlist[]>> {
    return this.http.get<ApiResponse<Playlist[]>>(`${this.base}/user/${userId}`);
  }

  getPlaylistById(playlistId: string): Observable<ApiResponse<Playlist>> {
    return this.http.get<ApiResponse<Playlist>>(`${this.base}/${playlistId}`);
  }

  updatePlaylist(playlistId: string, data: Partial<Playlist>): Observable<ApiResponse<Playlist>> {
    return this.http.patch<ApiResponse<Playlist>>(`${this.base}/${playlistId}`, data);
  }

  deletePlaylist(playlistId: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${playlistId}`);
  }

  addVideoToPlaylist(playlistId: string, videoId: string): Observable<ApiResponse<Playlist>> {
    return this.http.post<ApiResponse<Playlist>>(`${this.base}/${playlistId}/add/${videoId}`, {});
  }

  removeVideoFromPlaylist(playlistId: string, videoId: string): Observable<ApiResponse<Playlist>> {
    return this.http.patch<ApiResponse<Playlist>>(
      `${this.base}/${playlistId}/remove/${videoId}`,
      {},
    );
  }
}
