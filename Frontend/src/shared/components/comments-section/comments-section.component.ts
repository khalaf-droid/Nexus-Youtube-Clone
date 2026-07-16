import { CommonModule, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  type OnInit,
  signal,
} from '@angular/core';

import { type Comment } from '../../../core/models/comment.model';
import { CommentService } from '../../../core/services/comment.service';
import { LikeService } from '../../../core/services/like.service';
import { ToastService } from '../../../core/services/toast.service';
import { InfiniteScrollDirective } from '../../directives/infinite-scroll.directive';
import { CommentItemComponent } from '../comment/comment.component';
import { CommentFormComponent } from '../comment-form/comment-form.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'comments-section',
  imports: [
    CommonModule,
    DecimalPipe,
    CommentItemComponent,
    CommentFormComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    InfiniteScrollDirective,
  ],
  standalone: true,
  template: `
    <div class="comments-container mt-6 border-t border-divider pt-6">
      <!-- Title: Comments Count -->
      <div class="flex items-center gap-4 mb-6">
        <h2 class="text-lg font-bold text-on-surface">{{ totalComments() | number }} Comments</h2>
      </div>

      <!-- Add Comment Form -->
      <comment-form
        [loading]="submitting()"
        (postComment)="onAddComment($event)"
      />

      <!-- Comments List -->
      <div class="mt-6 space-y-4">
        @if (loading() && comments().length === 0) {
          <!-- Loading skeletons -->
          <div class="space-y-4">
            @for (s of [1, 2, 3]; track s) {
              <div class="flex gap-4">
                <loading-skeleton
                  type="avatar"
                  sizeClass="w-10 h-10 shrink-0"
                />
                <div class="flex-1">
                  <loading-skeleton
                    type="text"
                    [lines]="['w-1/4 h-3', 'w-full h-4 mt-2']"
                  />
                </div>
              </div>
            }
          </div>
        } @else if (comments().length === 0) {
          <!-- Empty State -->
          <empty-state
            icon="chat_bubble_outline"
            title="No comments yet"
            description="Be the first to share your thoughts on this video!"
          />
        } @else {
          <!-- Loop comments -->
          @for (comment of comments(); track comment._id) {
            <div class="mb-2">
              <comment-item
                [comment]="comment"
                (like)="onLikeComment(comment._id)"
                (edit)="onEditComment(comment._id, $event.content)"
                (delete)="onDeleteComment(comment._id)"
                (reply)="replyingTo.set(comment._id)"
              />
              @if (replyingTo() === comment._id) {
                <div class="ml-14 mt-2">
                  <comment-form
                    [loading]="submittingReply()"
                    (postComment)="onAddReply(comment._id, $event)"
                  />
                  <div class="flex justify-end mt-1">
                    <button class="text-xs text-on-surface-variant hover:text-on-surface transition-colors" (click)="replyingTo.set(null)">Cancel Reply</button>
                  </div>
                </div>
              }
              @if (comment.repliesCount! > 0) {
                <button
                  class="flex items-center gap-2 text-xs text-primary font-semibold hover:text-primary-hover transition-colors ml-14 mt-2"
                  (click)="toggleReplies(comment._id)"
                >
                  <span class="material-symbols-rounded text-[16px]">{{ showingReplies()[comment._id] ? 'expand_less' : 'expand_more' }}</span>
                  {{ showingReplies()[comment._id] ? 'Hide' : 'View' }} {{ comment.repliesCount }} {{ comment.repliesCount === 1 ? 'reply' : 'replies' }}
                </button>
              }

              @if (showingReplies()[comment._id]) {
                <div class="ml-14 mt-3 space-y-3 border-l-2 border-divider pl-4">
                  @for (reply of replies()[comment._id] || []; track reply._id) {
                    <comment-item
                      [comment]="reply"
                      (like)="onLikeComment(reply._id)"
                      (edit)="onEditComment(reply._id, $event.content)"
                      (delete)="onDeleteComment(reply._id)"
                      (reply)="replyingTo.set(comment._id)"
                    />
                  }
                </div>
              }
            </div>
          }
        }
      </div>

      <!-- Load More / Pagination -->
      @if (currentPage() < totalPages()) {
        <div
          appInfiniteScroll
          class="w-full flex justify-center py-4 mt-2"
          (scrolled)="loadMore()"
        >
          @if (loading()) {
            <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommentsSectionComponent implements OnInit {
  readonly videoId = input.required<string>();

  private readonly commentService = inject(CommentService);
  private readonly likeService = inject(LikeService);
  private readonly toast = inject(ToastService);

  readonly comments = signal<Comment[]>([]);
  readonly totalComments = signal(0);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly submittingReply = signal(false);
  readonly replyingTo = signal<string | null>(null);
  readonly replies = signal<Record<string, Comment[]>>({});
  readonly showingReplies = signal<Record<string, boolean>>({});
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadComments(true);
  }

  loadComments(reset = false): void {
    this.loading.set(true);
    const page = reset ? 1 : this.currentPage() + 1;
    this.commentService.getVideoComments(this.videoId(), page, 10).subscribe({
      next: (res) => {
        if (reset) {
          this.comments.set(res.data.comments ?? []);
        } else {
          this.comments.update((list) => [...list, ...(res.data.comments ?? [])]);
        }
        this.totalComments.set(res.data.totalResults ?? 0);
        this.totalPages.set(res.data.totalPages ?? 1);
        this.currentPage.set(res.data.currentPage ?? 1);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load comments');
        this.loading.set(false);
      },
    });
  }

  loadMore(): void {
    if (this.loading()) return;
    this.loadComments(false);
  }

  onAddComment(content: string): void {
    this.submitting.set(true);
    this.commentService.addComment(this.videoId(), content).subscribe({
      next: (res) => {
        // Prepend new comment
        this.comments.update((list) => [res.data, ...list]);
        this.totalComments.update((n) => n + 1);
        this.toast.success('Comment posted successfully');
        this.submitting.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to post comment');
        this.submitting.set(false);
      },
    });
  }

  onLikeComment(commentId: string): void {
    // Optimistic UI updates could go here
    this.likeService.toggleCommentLike(commentId).subscribe({
      next: (res) => {
        // Update top-level comments
        this.comments.update((list) =>
          list.map((c) => {
            if (c._id === commentId) {
              const currentLikes = c.likes ?? 0;
              const isLiked = res.data && (res.data as any).liked;
              return { ...c, likes: isLiked ? currentLikes + 1 : Math.max(0, currentLikes - 1) };
            }
            return c;
          }),
        );
        // Update replies if any
        this.replies.update((map) => {
          const newMap = { ...map };
          for (const key of Object.keys(newMap)) {
            newMap[key] = newMap[key].map((c) => {
              if (c._id === commentId) {
                const currentLikes = c.likes ?? 0;
                const isLiked = res.data && (res.data as any).liked;
                return { ...c, likes: isLiked ? currentLikes + 1 : Math.max(0, currentLikes - 1) };
              }
              return c;
            });
          }
          return newMap;
        });
      },
    });
  }

  onEditComment(commentId: string, content: string): void {
    this.commentService.updateComment(commentId, content).subscribe({
      next: (res) => {
        this.comments.update((list) =>
          list.map((c) => (c._id === commentId ? { ...c, content: res.data.content } : c)),
        );
        this.toast.success('Comment updated');
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to update comment');
      },
    });
  }

  onDeleteComment(commentId: string): void {
    if (confirm('Are you sure you want to delete this comment?')) {
      this.commentService.deleteComment(commentId).subscribe({
        next: () => {
          this.comments.update((list) => list.filter((c) => c._id !== commentId));
          this.totalComments.update((n) => Math.max(0, n - 1));
          this.toast.success('Comment deleted');
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to delete comment');
        },
      });
    }
  }

  onReplyTo(comment: Comment): void {
    this.replyingTo.set(comment._id);
  }

  onAddReply(parentCommentId: string, content: string): void {
    this.submittingReply.set(true);
    this.commentService.addComment(this.videoId(), content, parentCommentId).subscribe({
      next: (res) => {
        // Optimistically add it to replies
        this.replies.update((map) => ({
          ...map,
          [parentCommentId]: [res.data, ...(map[parentCommentId] || [])],
        }));
        
        // Update repliesCount on parent comment
        this.comments.update((list) =>
          list.map((c) => (c._id === parentCommentId ? { ...c, repliesCount: (c.repliesCount ?? 0) + 1 } : c)),
        );

        // Make sure replies are shown
        this.showingReplies.update((map) => ({ ...map, [parentCommentId]: true }));

        this.toast.success('Reply posted successfully');
        this.submittingReply.set(false);
        this.replyingTo.set(null);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to post reply');
        this.submittingReply.set(false);
      },
    });
  }

  toggleReplies(commentId: string): void {
    const isShowing = this.showingReplies()[commentId];
    if (isShowing) {
      this.showingReplies.update((map) => ({ ...map, [commentId]: false }));
    } else {
      this.showingReplies.update((map) => ({ ...map, [commentId]: true }));
      // Load replies if not already loaded
      if (!this.replies()[commentId] || this.replies()[commentId].length === 0) {
        this.commentService.getReplies(commentId).subscribe({
          next: (res) => {
            this.replies.update((map) => ({ ...map, [commentId]: res.data.comments || [] }));
          },
          error: () => this.toast.error('Failed to load replies'),
        });
      }
    }
  }
}
