import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { type ChannelAnalytics } from '../../../core/models/channel.model';
import { type Video } from '../../../core/models/video.model';
import { ChannelService } from '../../../core/services/channel.service';
import { ToastService } from '../../../core/services/toast.service';
import { VideoService } from '../../../core/services/video.service';

@Component({
  selector: 'app-studio-dashboard',
  imports: [CommonModule, DecimalPipe, DatePipe, RouterLink],
  standalone: true,
  template: `
    <div class="studio-dashboard space-y-6">
      <div>
        <h1 class="text-xl font-bold text-on-surface">Channel Dashboard</h1>
        <p class="text-sm text-on-surface-variant mt-1">
          Quick summary and overview of your channel statistics.
        </p>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          @for (s of [1, 2, 3, 4]; track s) {
            <div
              class="bg-surface border border-divider rounded-global p-6 animate-pulse h-28"
            ></div>
          }
        </div>
      } @else if (stats()) {
        <!-- Stats Widgets -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <!-- Subscribers -->
          <div
            class="bg-surface border border-divider rounded-global p-5 flex items-center justify-between shadow-dark"
          >
            <div class="space-y-1">
              <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
                >Subscribers</span
              >
              <p class="text-2xl font-bold text-on-surface">
                {{ stats()!.totalSubscribers | number }}
              </p>
            </div>
            <div
              class="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary"
            >
              <span class="material-symbols-rounded">group</span>
            </div>
          </div>

          <!-- Views -->
          <div
            class="bg-surface border border-divider rounded-global p-5 flex items-center justify-between shadow-dark"
          >
            <div class="space-y-1">
              <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
                >Views</span
              >
              <p class="text-2xl font-bold text-on-surface">{{ stats()!.totalViews | number }}</p>
            </div>
            <div
              class="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent"
            >
              <span class="material-symbols-rounded">visibility</span>
            </div>
          </div>

          <!-- Videos -->
          <div
            class="bg-surface border border-divider rounded-global p-5 flex items-center justify-between shadow-dark"
          >
            <div class="space-y-1">
              <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
                >Videos Uploaded</span
              >
              <p class="text-2xl font-bold text-on-surface">{{ stats()!.totalVideos | number }}</p>
            </div>
            <div
              class="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center text-warning"
            >
              <span class="material-symbols-rounded">video_library</span>
            </div>
          </div>

          <!-- Likes -->
          <div
            class="bg-surface border border-divider rounded-global p-5 flex items-center justify-between shadow-dark"
          >
            <div class="space-y-1">
              <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
                >Total Likes</span
              >
              <p class="text-2xl font-bold text-on-surface">{{ stats()!.totalLikes | number }}</p>
            </div>
            <div
              class="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center text-success"
            >
              <span class="material-symbols-rounded">thumb_up</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          <!-- Recent Uploads Section -->
          <div
            class="lg:col-span-2 bg-surface border border-divider rounded-global shadow-dark flex flex-col"
          >
            <div class="p-5 border-b border-divider flex items-center justify-between">
              <h2 class="text-base font-semibold text-on-surface">Recent Uploads</h2>
              <a
                routerLink="/studio/content"
                class="text-xs font-semibold text-primary hover:underline"
                >View All</a
              >
            </div>
            <div class="p-0 flex-1">
              @if (recentVideos().length === 0) {
                <div class="p-8 text-center text-on-surface-variant text-sm">
                  <span class="material-symbols-rounded text-4xl block opacity-50 mb-2"
                    >video_library</span
                  >
                  No videos uploaded yet.
                </div>
              } @else {
                <div class="divide-y divide-divider">
                  @for (video of recentVideos(); track video._id) {
                    <div class="p-4 flex gap-4 hover:bg-surface-variant/30 transition-colors">
                      <div
                        class="w-32 aspect-video rounded-lg overflow-hidden bg-surface-variant shrink-0 relative border border-divider flex items-center justify-center"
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
                        <div
                          class="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-medium px-1.5 py-0.5 rounded"
                        >
                          {{ video.duration | number: '1.0-0' }}s
                        </div>
                      </div>
                      <div class="flex-1 min-w-0 flex flex-col justify-center">
                        <h3
                          class="text-sm font-semibold text-on-surface truncate"
                          [title]="video.title"
                        >
                          {{ video.title }}
                        </h3>
                        <p class="text-xs text-on-surface-variant mt-1">
                          {{ video.views | number }} views •
                          {{ video.createdAt | date: 'mediumDate' }}
                        </p>
                        <div class="mt-2 flex items-center gap-2">
                          <span
                            class="px-2 py-0.5 text-[10px] font-semibold rounded-full"
                            [ngClass]="
                              video.isPublished
                                ? 'bg-success/15 text-success'
                                : 'bg-on-surface-variant/15 text-on-surface-variant'
                            "
                          >
                            {{ video.isPublished ? 'Public' : 'Private' }}
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          </div>

          <!-- Quick actions & Analytics links -->
          <div class="space-y-6">
            <!-- Widget 1: Creator Tips -->
            <div
              class="bg-surface border border-divider rounded-global p-6 space-y-4 shadow-dark h-auto"
            >
              <h2 class="text-base font-semibold text-on-surface">Creator Hub</h2>
              <p class="text-xs text-on-surface-variant leading-relaxed">
                Want to grow your audience? Check out the analytics page to understand which videos
                are performing best, who your subscribers are, and what category gets the most
                engagement.
              </p>
              <div class="flex gap-2">
                <a
                  routerLink="/studio/analytics"
                  class="px-4 py-2 bg-accent text-on-accent text-xs font-bold rounded-lg hover:opacity-90 transition-opacity text-center w-full inline-block"
                >
                  View Channel Analytics
                </a>
              </div>
            </div>

            <!-- Widget 2: Upload Action Shortcut -->
            <div
              class="bg-surface border border-divider rounded-global p-6 space-y-4 shadow-dark h-auto"
            >
              <h2 class="text-base font-semibold text-on-surface">Publish New Video</h2>
              <p class="text-xs text-on-surface-variant leading-relaxed">
                Ready to publish something new to your viewers? Start uploading a video file now.
              </p>
              <div class="flex gap-2">
                <a
                  routerLink="/studio/upload"
                  class="px-4 py-2 bg-primary text-on-primary text-xs font-bold rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 w-full"
                >
                  <span class="material-symbols-rounded text-base">upload</span>
                  Upload Video
                </a>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioDashboardComponent implements OnInit {
  private readonly channelService = inject(ChannelService);
  private readonly videoService = inject(VideoService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly stats = signal<ChannelAnalytics | null>(null);
  readonly recentVideos = signal<Video[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentVideos();
  }

  loadStats(): void {
    this.loading.set(true);
    this.channelService.getAnalyticsOverview().subscribe({
      next: (res) => {
        this.stats.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load creator overview statistics');
        this.loading.set(false);
      },
    });
  }

  loadRecentVideos(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.videoService
      .getVideos({
        userId: user._id,
        limit: 3,
        sortBy: 'createdAt',
        sortType: 'desc',
      })
      .subscribe({
        next: (res) => {
          this.recentVideos.set(res.data.videos ?? []);
        },
        error: (err) => {
          console.error('Failed to load recent videos', err);
        },
      });
  }
}
