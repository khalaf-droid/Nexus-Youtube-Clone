import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';

import { type Video } from '../../../core/models/video.model';
import { LikeService } from '../../../core/services/like.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { VideoCardComponent } from '../../../shared/components/video-card/video-card.component';

@Component({
  selector: 'app-liked',
  imports: [
    CommonModule,
    VideoCardComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  standalone: true,
  template: `
    <div class="liked-feed-page max-w-7xl mx-auto p-4 lg:p-6">
      <h1 class="text-xl font-bold text-on-surface mb-6 flex items-center gap-2">
        <span class="material-symbols-rounded text-primary">thumb_up</span>
        Liked Videos
      </h1>

      @if (loading()) {
        <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
          @for (s of [1, 2, 3, 4]; track s) {
            <loading-skeleton type="video-card" />
          }
        </div>
      } @else if (videos().length === 0) {
        <empty-state
          icon="thumb_up_off_alt"
          title="No liked videos"
          description="Videos you like will be listed here."
        />
      } @else {
        <!-- Liked videos Grid -->
        <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
          @for (video of videos(); track video._id) {
            <video-card
              layout="grid"
              [video]="video"
              [showRemove]="true"
              (removeClick)="removeLike(video._id)"
            />
          }
        </div>

        <div class="mt-8">
          <app-pagination
            [currentPage]="currentPage()"
            [totalPages]="totalPages()"
            (pageChange)="onPageChange($event)"
          />
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikedComponent implements OnInit {
  private readonly likeService = inject(LikeService);
  private readonly toast = inject(ToastService);

  readonly videos = signal<Video[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadLikedVideos();
  }

  loadLikedVideos(): void {
    this.loading.set(true);
    this.likeService.getLikedVideos(this.currentPage(), 12).subscribe({
      next: (res) => {
        this.videos.set(res.data.videos ?? []);
        this.totalPages.set(res.data.totalPages ?? 1);
        this.currentPage.set(res.data.currentPage ?? 1);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load liked videos');
        this.loading.set(false);
      },
    });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadLikedVideos();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  removeLike(videoId: string): void {
    this.likeService.toggleVideoLike(videoId).subscribe({
      next: () => {
        this.videos.update((vids) => vids.filter((v) => v._id !== videoId));
        this.toast.success('Removed from liked videos');
      },
      error: () => {
        this.toast.error('Failed to remove like');
      },
    });
  }
}
