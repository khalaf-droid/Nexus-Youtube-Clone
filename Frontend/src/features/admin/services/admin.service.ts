import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { User } from '../../../core/models/user.model';
import type { Video } from '../../../core/models/video.model';
import type { Comment } from '../../../core/models/comment.model';
import type { ApiResponse } from '../../../core/models/api.model';

export interface AdminStats {
  users: {
    total: number;
    newToday: number;
    newThisMonth: number;
    active: number;
    banned: number;
    suspended: number;
    admins: number;
    verified: number;
  };
  videos: {
    total: number;
    newToday: number;
    published: number;
    unpublished: number;
    totalViews: number;
    totalShares: number;
  };
  engagement: {
    comments: number;
    likes: number;
    subscriptions: number;
    playlists: number;
  };
}

export interface PlatformSettings {
  allowRegistration: boolean;
  requireEmailVerification: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  maxVideoSizeMb: number;
  maxThumbnailSizeMb: number;
  allowedVideoTypes: string[];
  allowedImageTypes: string[];
  maxVideoTitleLength: number;
  maxVideoDescriptionLength: number;
  maxCommentLength: number;
  apiRateLimitPerMinute: number;
  commentsEnabled: boolean;
  likesEnabled: boolean;
  sharingEnabled: boolean;
  playlistsEnabled: boolean;
  platformName: string;
  platformTagline: string;
  supportEmail: string;
  cloudinaryEnabled: boolean;
}

export interface Report {
  _id: string;
  type: 'video' | 'comment' | 'channel';
  video?: any;
  comment?: any;
  channel?: any;
  reportedBy: any;
  reason: string;
  description: string;
  status: 'pending' | 'resolved' | 'dismissed';
  resolvedBy?: any;
  resolvedAt?: string;
  adminNotes?: string;
  createdAt: string;
  reportedContent?: any;
}

export interface AuditLog {
  _id: string;
  admin: any;
  action: string;
  targetId?: string;
  targetType?: string;
  description: string;
  metadata?: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export interface SystemHealth {
  status: string;
  uptime: number;
  timestamp: string;
  server: any;
  process: any;
  database: any;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiBaseUrl}/admin`;

  // ─── USERS ────────────────────────────────────────────────────────────────
  getUsers(params: any): Observable<ApiResponse<{ users: User[]; totalCount: number; currentPage: number; totalPages: number }>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/users`, { params: httpParams });
  }

  suspendUser(userId: string, reason: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/users/${userId}/suspend`, { reason });
  }

  unsuspendUser(userId: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/users/${userId}/unsuspend`, {});
  }

  banUser(userId: string, reason: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/users/${userId}/ban`, { reason });
  }

  unbanUser(userId: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/users/${userId}/unban`, {});
  }

  deleteUser(userId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/users/${userId}`);
  }

  promoteUser(userId: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/users/${userId}/promote`, {});
  }

  demoteUser(userId: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/users/${userId}/demote`, {});
  }

  // ─── VIDEOS ───────────────────────────────────────────────────────────────
  getVideos(params: any): Observable<ApiResponse<{ videos: Video[]; totalCount: number; currentPage: number; totalPages: number }>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/videos`, { params: httpParams });
  }

  deleteVideo(videoId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/videos/${videoId}`);
  }

  forcePrivate(videoId: string): Observable<ApiResponse<Video>> {
    return this.http.patch<ApiResponse<Video>>(`${this.baseUrl}/videos/${videoId}/force-private`, {});
  }

  forcePublic(videoId: string): Observable<ApiResponse<Video>> {
    return this.http.patch<ApiResponse<Video>>(`${this.baseUrl}/videos/${videoId}/force-public`, {});
  }

  // ─── COMMENTS ─────────────────────────────────────────────────────────────
  getComments(params: any): Observable<ApiResponse<{ comments: Comment[]; totalCount: number; currentPage: number; totalPages: number }>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/comments`, { params: httpParams });
  }

  deleteComment(commentId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/comments/${commentId}`);
  }

  hideComment(commentId: string): Observable<ApiResponse<Comment>> {
    return this.http.patch<ApiResponse<Comment>>(`${this.baseUrl}/comments/${commentId}/hide`, {});
  }

  approveComment(commentId: string): Observable<ApiResponse<Comment>> {
    return this.http.patch<ApiResponse<Comment>>(`${this.baseUrl}/comments/${commentId}/approve`, {});
  }

  // ─── REPORTS ──────────────────────────────────────────────────────────────
  getReports(params: any): Observable<ApiResponse<{ reports: Report[]; totalCount: number; currentPage: number; totalPages: number; summary: any }>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/reports`, { params: httpParams });
  }

  resolveReport(reportId: string, adminNotes: string): Observable<ApiResponse<Report>> {
    return this.http.patch<ApiResponse<Report>>(`${this.baseUrl}/reports/${reportId}/resolve`, { adminNotes });
  }

  dismissReport(reportId: string, adminNotes: string): Observable<ApiResponse<Report>> {
    return this.http.patch<ApiResponse<Report>>(`${this.baseUrl}/reports/${reportId}/dismiss`, { adminNotes });
  }

  // ─── ANALYTICS ────────────────────────────────────────────────────────────
  getOverview(): Observable<ApiResponse<AdminStats>> {
    return this.http.get<ApiResponse<AdminStats>>(`${this.baseUrl}/analytics/overview`);
  }

  getGrowthData(days: number = 30): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/analytics/growth?days=${days}`);
  }

  getTopCreators(limit: number = 10): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/analytics/top-creators?limit=${limit}`);
  }

  getMostViewedVideos(limit: number = 5): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/analytics/most-viewed?limit=${limit}`);
  }

  getCategoryStats(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/analytics/categories`);
  }

  // ─── SETTINGS ─────────────────────────────────────────────────────────────
  getSettings(): Observable<ApiResponse<PlatformSettings>> {
    return this.http.get<ApiResponse<PlatformSettings>>(`${this.baseUrl}/settings`);
  }

  updateSettings(settings: Partial<PlatformSettings>): Observable<ApiResponse<PlatformSettings>> {
    return this.http.patch<ApiResponse<PlatformSettings>>(`${this.baseUrl}/settings`, settings);
  }

  // ─── AUDIT LOGS & SYSTEM ──────────────────────────────────────────────────
  getAuditLogs(params: any): Observable<ApiResponse<{ logs: AuditLog[]; totalCount: number; currentPage: number; totalPages: number }>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/audit-logs`, { params: httpParams });
  }

  getSystemHealth(): Observable<ApiResponse<SystemHealth>> {
    return this.http.get<ApiResponse<SystemHealth>>(`${this.baseUrl}/system/health`);
  }
}
