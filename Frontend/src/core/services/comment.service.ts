import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type Comment, type CommentListResponse } from '../models/comment.model';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/comments`;

  getVideoComments(
    videoId: string,
    page = 1,
    limit = 20,
  ): Observable<ApiResponse<CommentListResponse>> {
    return this.http.get<ApiResponse<CommentListResponse>>(`${this.base}/video/${videoId}`, {
      params: { page: String(page), limit: String(limit) },
    });
  }

  addComment(
    videoId: string,
    content: string,
    parentCommentId?: string,
  ): Observable<ApiResponse<Comment>> {
    return this.http.post<ApiResponse<Comment>>(`${this.base}/video/${videoId}`, {
      content,
      parentCommentId: parentCommentId,
    });
  }

  getReplies(
    commentId: string,
    page = 1,
    limit = 10,
  ): Observable<ApiResponse<CommentListResponse>> {
    return this.http.get<ApiResponse<CommentListResponse>>(`${this.base}/${commentId}/replies`, {
      params: { page: String(page), limit: String(limit) },
    });
  }

  updateComment(commentId: string, content: string): Observable<ApiResponse<Comment>> {
    return this.http.patch<ApiResponse<Comment>>(`${this.base}/${commentId}`, { content });
  }

  deleteComment(commentId: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.base}/${commentId}`);
  }
}
