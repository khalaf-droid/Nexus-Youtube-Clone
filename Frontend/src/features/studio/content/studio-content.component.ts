import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { type Video } from '../../../core/models/video.model';
import { ToastService } from '../../../core/services/toast.service';
import { VideoService } from '../../../core/services/video.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-studio-content',
  imports: [
    CommonModule,
    DecimalPipe,
    DatePipe,
    RouterLink,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  standalone: true,
  template: `
    <div class="studio-content space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold text-on-surface">Channel Content</h1>
          <p class="text-sm text-on-surface-variant mt-1">
            Manage all your uploaded videos and status.
          </p>
        </div>
        <a
          routerLink="/studio/upload"
          class="btn-primary flex items-center gap-1.5 px-4 py-2"
        >
          <span class="material-symbols-rounded text-base">upload</span>
          Upload Video
        </a>
      </div>

      <!-- Videos Table/List -->
      <div class="bg-surface border border-divider rounded-global overflow-hidden shadow-dark">
        @if (loading()) {
          <div class="p-6 space-y-4">
            @for (s of [1, 2, 3]; track s) {
              <loading-skeleton type="list" />
            }
          </div>
        } @else if (videos().length === 0) {
          <empty-state
            icon="video_library"
            title="Upload some videos"
            description="You haven't uploaded any videos yet. Click upload to get started!"
            actionLabel="Upload Video"
            [routerLink]="['/studio/upload']"
          />
        } @else {
          <!-- Table layout -->
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr
                  class="border-b border-divider text-xs font-semibold text-on-surface-variant uppercase tracking-wider bg-surface-container"
                >
                  <th class="p-4 w-2/5">Video</th>
                  <th class="p-4">Visibility</th>
                  <th class="p-4">Date</th>
                  <th class="p-4">Views</th>
                  <th class="p-4">Likes</th>
                  <th class="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (video of videos(); track video._id) {
                  <tr class="border-b border-divider hover:bg-surface-variant/40 transition-colors">
                    <!-- Video details -->
                    <td class="p-4">
                      <div class="flex gap-3 min-w-0">
                        <div
                          class="relative w-24 aspect-video rounded overflow-hidden bg-surface-variant shrink-0 border border-divider flex items-center justify-center"
                        >
                          @if (video.thumbnail?.url) {
                            <img
                              class="w-full h-full object-cover"
                              [src]="video.thumbnail.url"
                              [alt]="video.title"
                            />
                          } @else {
                            <video
                              class="w-full h-full object-cover"
                              [src]="video.videoFile.url"
                              muted
                              preload="metadata"
                            ></video>
                          }
                        </div>
                        <div class="min-w-0 flex flex-col justify-center">
                          <span
                            class="text-sm font-semibold text-on-surface truncate block"
                            [title]="video.title"
                          >
                            {{ video.title }}
                          </span>
                          <span
                            class="text-xs text-on-surface-variant line-clamp-1 mt-0.5"
                            [title]="video.description"
                          >
                            {{ video.description || 'No description' }}
                          </span>
                        </div>
                      </div>
                    </td>

                    <!-- Visibility Toggle publish -->
                    <td class="p-4">
                      <button
                        class="px-2.5 py-1 text-xs font-semibold rounded-full transition-colors"
                        [ngClass]="
                          video.isPublished
                            ? 'bg-success/15 text-success hover:bg-success/20'
                            : 'bg-on-surface-variant/10 text-on-surface-variant hover:bg-on-surface-variant/20'
                        "
                        [title]="video.isPublished ? 'Click to make private' : 'Click to publish'"
                        (click)="togglePublish(video._id)"
                      >
                        {{ video.isPublished ? 'Public' : 'Private' }}
                      </button>
                    </td>

                    <!-- Date -->
                    <td class="p-4 text-sm text-on-surface-variant">
                      {{ video.createdAt | date: 'mediumDate' }}
                    </td>

                    <!-- Views -->
                    <td class="p-4 text-sm text-on-surface">
                      {{ video.views | number }}
                    </td>

                    <!-- Likes -->
                    <td class="p-4 text-sm text-on-surface">
                      {{ video.likes | number }}
                    </td>

                    <!-- Action items -->
                    <td class="p-4 text-right">
                      <div class="flex items-center justify-end gap-1.5">
                        <a
                          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant hover:text-on-surface transition-colors"
                          title="Edit video metadata"
                          [routerLink]="['/studio/edit', video._id]"
                        >
                          <span class="material-symbols-rounded text-lg">edit</span>
                        </a>
                        <button
                          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant hover:text-error transition-colors"
                          title="Delete video"
                          (click)="deleteVideo(video._id)"
                        >
                          <span class="material-symbols-rounded text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="p-4 border-t border-divider">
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
export class StudioContentComponent implements OnInit {
  private readonly videoService = inject(VideoService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly videos = signal<Video[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadContent();
  }

  loadContent(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.loading.set(true);
    this.videoService
      .getVideos({
        userId: user._id,
        page: this.currentPage(),
        limit: 10,
        sortBy: 'createdAt',
        sortType: 'desc',
      })
      .subscribe({
        next: (res) => {
          this.videos.set(res.data.videos ?? []);
          this.totalPages.set(res.data.totalPages ?? 1);
          this.currentPage.set(res.data.currentPage ?? 1);
          this.loading.set(false);
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to load studio content');
          this.loading.set(false);
        },
      });
  }

  togglePublish(id: string): void {
    this.videoService.togglePublish(id).subscribe({
      next: (res) => {
        this.videos.update((list) =>
          list.map((v) => (v._id === id ? { ...v, isPublished: res.data.isPublished } : v)),
        );
        this.toast.success(
          res.data.isPublished ? 'Video published to public' : 'Video set to private',
        );
      },
    });
  }

  deleteVideo(id: string): void {
    if (confirm('Are you sure you want to permanently delete this video? This cannot be undone.')) {
      this.videoService.deleteVideo(id).subscribe({
        next: () => {
          this.videos.update((list) => list.filter((v) => v._id !== id));
          this.toast.success('Video deleted successfully');
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to delete video');
        },
      });
    }
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadContent();
  }
}
