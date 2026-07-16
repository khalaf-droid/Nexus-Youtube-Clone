import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';

import { type Video } from '../../../core/models/video.model';
import { DialogService } from '../../../core/services/dialog.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserService } from '../../../core/services/user.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { VideoCardComponent } from '../../../shared/components/video-card/video-card.component';

@Component({
  selector: 'app-history',
  imports: [
    CommonModule,
    VideoCardComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  standalone: true,
  template: `
    <div class="history-feed-page max-w-5xl mx-auto p-4 lg:p-6">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-xl font-bold text-on-surface flex items-center gap-2">
          <span class="material-symbols-rounded text-primary">history</span>
          Watch History
        </h1>
        @if (videos().length > 0 && !loading()) {
          <button
            class="text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-variant px-4 py-2 rounded-full transition-colors flex items-center gap-2"
            (click)="clearHistory()"
          >
            <span class="material-symbols-rounded text-xl">delete</span>
            Clear all watch history
          </button>
        }
      </div>

      <div class="flex flex-col gap-5">
        @if (loading()) {
          @for (s of [1, 2, 3, 4]; track s) {
            <loading-skeleton type="list" />
          }
        } @else if (videos().length === 0) {
          <empty-state
            icon="history"
            title="Keep track of what you watch"
            description="Your watch history is empty. Videos you watch will be listed here."
          />
        } @else {
          @for (video of videos(); track video._id) {
            <video-card
              layout="list"
              [video]="video"
              [showRemove]="true"
              (removeClick)="removeFromHistory(video._id)"
            />
          }

          <div class="mt-8">
            <app-pagination
              [currentPage]="currentPage()"
              [totalPages]="totalPages()"
              (pageChange)="onPageChange($event)"
            />
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoryComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);

  readonly videos = signal<Video[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.loading.set(true);
    this.userService.getWatchHistory(this.currentPage(), 12).subscribe({
      next: (res) => {
        this.videos.set(res.data.videos ?? []);
        this.totalPages.set(res.data.totalPages ?? 1);
        this.currentPage.set(res.data.currentPage ?? 1);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load watch history');
        this.loading.set(false);
      },
    });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadHistory();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  removeFromHistory(videoId: string): void {
    this.userService.removeFromWatchHistory(videoId).subscribe({
      next: () => {
        this.videos.update((vids) => vids.filter((v) => v._id !== videoId));
        this.toast.success('Removed from watch history');
      },
      error: () => {
        this.toast.error('Failed to remove from history');
      },
    });
  }

  clearHistory(): void {
    this.dialog
      .confirm({
        title: 'Clear watch history?',
        message: 'Your watch history will be cleared. This cannot be undone.',
        confirmLabel: 'Clear history',
        cancelLabel: 'Cancel',
        destructive: true,
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          this.userService.clearWatchHistory().subscribe({
            next: () => {
              this.videos.set([]);
              this.totalPages.set(1);
              this.currentPage.set(1);
              this.toast.success('Watch history cleared');
            },
            error: () => {
              this.toast.error('Failed to clear watch history');
            },
          });
        }
      });
  }
}
