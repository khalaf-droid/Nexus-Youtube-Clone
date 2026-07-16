import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { type ChannelProfile } from '../../../core/models/channel.model';
import { type Video } from '../../../core/models/video.model';
import { ChannelService } from '../../../core/services/channel.service';
import { ToastService } from '../../../core/services/toast.service';
import { ChannelHeaderComponent } from '../../../shared/components/channel-header/channel-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { VideoCardComponent } from '../../../shared/components/video-card/video-card.component';
import { InfiniteScrollDirective } from '../../../shared/directives/infinite-scroll.directive';

@Component({
  selector: 'app-channel-videos',
  imports: [
    CommonModule,
    ChannelHeaderComponent,
    VideoCardComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    InfiniteScrollDirective,
  ],
  standalone: true,
  template: `
    <div class="channel-videos-page">
      @if (loading() && !profile()) {
        <!-- Skeleton -->
        <div class="max-w-7xl mx-auto p-6 space-y-6">
          <loading-skeleton
            type="custom"
            customClass="h-48 w-full rounded-b-xl"
          />
        </div>
      } @else if (profile()) {
        <channel-header [channel]="profile()!" />

        <div class="max-w-7xl mx-auto px-4 md:px-6 py-6">
          @if (videosLoading()) {
            <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
              @for (s of [1, 2, 3, 4]; track s) {
                <loading-skeleton type="video-card" />
              }
            </div>
          } @else if (videos().length === 0) {
            <empty-state
              icon="videocam_off"
              title="No videos posted"
              description="This creator has not uploaded any videos yet."
            />
          } @else {
            <!-- Videos Grid -->
            <div class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
              @for (video of videos(); track video._id) {
                <video-card
                  layout="grid"
                  [video]="video"
                />
              }
            </div>

            <!-- Infinite Scroll Sentinel -->
            @if (currentPage() < totalPages()) {
              <div
                appInfiniteScroll
                class="w-full flex justify-center py-8"
                (scrolled)="loadMore()"
              >
                @if (loadingMore()) {
                  <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                }
              </div>
            }
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelVideosComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly channelService = inject(ChannelService);
  private readonly toast = inject(ToastService);

  readonly profile = signal<ChannelProfile | null>(null);
  readonly videos = signal<Video[]>([]);
  readonly loading = signal(true);
  readonly videosLoading = signal(true);
  readonly loadingMore = signal(false);

  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const username = params.get('username');
      if (username) {
        this.videos.set([]);
        this.currentPage.set(1);
        this.loadProfileAndVideos(username);
      }
    });
  }

  loadProfileAndVideos(username: string): void {
    this.loading.set(true);
    this.channelService.getChannel(username).subscribe({
      next: (res) => {
        this.profile.set(res.data);
        this.loading.set(false);
        this.loadVideos();
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load channel info');
        this.loading.set(false);
      },
    });
  }

  loadMore(): void {
    if (this.loadingMore() || this.currentPage() >= this.totalPages()) return;
    this.currentPage.update((p) => p + 1);
    this.loadVideos(true);
  }

  loadVideos(append = false): void {
    const prof = this.profile();
    if (!prof) return;

    if (append) {
      this.loadingMore.set(true);
    } else {
      this.videosLoading.set(true);
    }
    this.channelService.getChannelVideos(prof.username, this.currentPage(), 12).subscribe({
      next: (res) => {
        // Map channel profile onto each video owner field if needed for cards
        const mappedVideos: Video[] = (res.data.videos ?? []).map((v) => ({
          ...v,
          owner: {
            _id: prof._id,
            username: prof.username,
            fullName: prof.fullName,
            email: prof.email,
            avatar: prof.avatar,
          },
        }));

        if (append) {
          this.videos.update((list) => [...list, ...mappedVideos]);
        } else {
          this.videos.set(mappedVideos);
        }
        this.totalPages.set(res.data.totalPages ?? 1);
        this.currentPage.set(res.data.currentPage ?? 1);
        this.videosLoading.set(false);
        this.loadingMore.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load channel videos');
        this.videosLoading.set(false);
        this.loadingMore.set(false);
      },
    });
  }
}
