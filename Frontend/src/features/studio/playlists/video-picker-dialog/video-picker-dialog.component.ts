import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { type Video } from '../../../../core/models/video.model';
import { ToastService } from '../../../../core/services/toast.service';
import { VideoService } from '../../../../core/services/video.service';
import { InfiniteScrollDirective } from '../../../../shared/directives/infinite-scroll.directive';

export interface VideoPickerData {
  playlistId: string;
  excludeVideoIds: string[];
}

@Component({
  selector: 'app-video-picker-dialog',
  imports: [DatePipe, InfiniteScrollDirective],
  standalone: true,
  template: `
    <div class="p-6 w-[600px] max-w-full flex flex-col h-[70vh] max-h-[800px]">
      <div class="flex items-center justify-between mb-4 shrink-0">
        <h2 class="text-lg font-bold text-on-surface">Add videos to playlist</h2>
        <button
          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant transition-colors"
          (click)="close()"
        >
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>

      <!-- Search Box -->
      <div class="relative mb-4 shrink-0">
        <span
          class="material-symbols-rounded absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
          >search</span
        >
        <input
          #searchInput
          type="text"
          placeholder="Search your videos"
          class="w-full bg-surface-variant border border-divider rounded-xl pl-10 pr-4 py-2.5 text-sm text-on-surface focus:border-primary outline-none transition-colors"
          (keyup.enter)="search(searchInput.value)"
        />
      </div>

      <!-- Video List -->
      <div
        class="flex-1 overflow-y-auto custom-scrollbar"
        appInfiniteScroll
        (scrolled)="loadMore()"
      >
        @if (isLoading() && page === 1) {
          <div class="flex justify-center p-8">
            <span class="material-symbols-rounded animate-spin text-primary text-3xl"
              >progress_activity</span
            >
          </div>
        } @else {
          @for (video of videos(); track video._id) {
            <label
              class="flex items-start gap-4 p-3 hover:bg-surface-variant rounded-xl cursor-pointer transition-colors group"
            >
              <input
                type="checkbox"
                class="mt-2 w-5 h-5 rounded border-divider text-primary focus:ring-primary focus:ring-offset-surface bg-transparent cursor-pointer"
                [checked]="selectedIds().includes(video._id)"
                (change)="toggleSelection(video._id)"
              />
              <div
                class="relative w-32 aspect-video rounded-lg overflow-hidden bg-surface-variant shrink-0"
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
              <div class="flex-1 min-w-0 pt-1">
                <h4
                  class="text-sm font-medium text-on-surface line-clamp-2 group-hover:text-accent transition-colors"
                >
                  {{ video.title }}
                </h4>
                <p class="text-xs text-on-surface-variant mt-1">
                  {{ video.createdAt | date: 'mediumDate' }}
                </p>
              </div>
            </label>
          } @empty {
            <div class="text-center p-8 text-on-surface-variant">
              <span class="material-symbols-rounded text-4xl mb-2">video_library</span>
              <p>No videos found</p>
            </div>
          }

          @if (isLoading() && page > 1) {
            <div class="flex justify-center p-4">
              <span class="material-symbols-rounded animate-spin text-primary"
                >progress_activity</span
              >
            </div>
          }
        }
      </div>

      <!-- Action Footer -->
      <div class="mt-4 pt-4 border-t border-divider flex items-center justify-between shrink-0">
        <span class="text-sm text-on-surface-variant">{{ selectedIds().length }} selected</span>
        <div class="flex gap-2">
          <button
            class="px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-variant rounded-full transition-colors"
            (click)="close()"
          >
            Cancel
          </button>
          <button
            class="px-4 py-2 text-sm font-medium bg-primary text-on-primary hover:bg-primary/90 rounded-full transition-colors disabled:opacity-50"
            [disabled]="selectedIds().length === 0"
            (click)="confirm()"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoPickerDialogComponent implements OnInit {
  readonly data = inject<VideoPickerData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<VideoPickerDialogComponent>);
  readonly videoService = inject(VideoService);
  readonly authService = inject(AuthService);
  readonly toast = inject(ToastService);

  readonly videos = signal<Video[]>([]);
  readonly selectedIds = signal<string[]>([]);
  readonly isLoading = signal(false);

  page = 1;
  hasMore = true;
  currentQuery = '';

  ngOnInit(): void {
    this.loadVideos();
  }

  loadVideos(): void {
    if (this.isLoading() || !this.hasMore) return;

    const user = this.authService.currentUser();
    if (!user) return;

    this.isLoading.set(true);
    this.videoService
      .getVideos({
        page: this.page,
        limit: 20,
        userId: user._id,
        query: this.currentQuery,
      })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            // Filter out videos that are already in the playlist
            const filteredVideos = res.data.videos.filter(
              (v) => !this.data.excludeVideoIds.includes(v._id),
            );

            if (this.page === 1) {
              this.videos.set(filteredVideos);
            } else {
              this.videos.update((v) => [...v, ...filteredVideos]);
            }

            this.hasMore = this.page < res.data.totalPages;
          }
        },
        error: () => this.toast.error('Failed to load videos'),
      });
  }

  loadMore(): void {
    if (this.hasMore) {
      this.page++;
      this.loadVideos();
    }
  }

  search(query: string): void {
    this.currentQuery = query;
    this.page = 1;
    this.hasMore = true;
    this.videos.set([]);
    this.loadVideos();
  }

  toggleSelection(videoId: string): void {
    this.selectedIds.update((ids) => {
      if (ids.includes(videoId)) {
        return ids.filter((id) => id !== videoId);
      } else {
        return [...ids, videoId];
      }
    });
  }

  confirm(): void {
    this.dialogRef.close(this.selectedIds());
  }

  close(): void {
    this.dialogRef.close();
  }
}
