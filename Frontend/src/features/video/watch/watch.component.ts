import { CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  type OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { type Video } from '../../../core/models/video.model';
import { ToastService } from '../../../core/services/toast.service';
import { VideoService } from '../../../core/services/video.service';
import { CommentsSectionComponent } from '../../../shared/components/comments-section/comments-section.component';
import { ErrorStateComponent } from '../../../shared/components/empty-state/error-state.component';
import { LikeButtonComponent } from '../../../shared/components/like-button/like-button.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { SubscribeButtonComponent } from '../../../shared/components/subscribe-button/subscribe-button.component';
import { VideoCardComponent } from '../../../shared/components/video-card/video-card.component';
import { VideoPlayerComponent } from '../../../shared/components/video-player/video-player.component';

@Component({
  selector: 'app-watch',
  imports: [
    CommonModule,
    DatePipe,
    RouterLink,
    VideoPlayerComponent,
    SubscribeButtonComponent,
    LikeButtonComponent,
    CommentsSectionComponent,
    SkeletonLoaderComponent,
    ErrorStateComponent,
    VideoCardComponent,
  ],
  standalone: true,
  template: `
    <div
      class="watch-page-container max-w-7xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6"
    >
      @if (loading()) {
        <!-- Skeleton loading watch layout -->
        <div class="lg:col-span-2 space-y-4">
          <loading-skeleton type="detail" />
        </div>
        <div class="space-y-4">
          @for (s of [1, 2, 3, 4]; track s) {
            <loading-skeleton type="list" />
          }
        </div>
      } @else if (error()) {
        <!-- Error state -->
        <div class="col-span-full">
          <error-state
            [message]="errorMsg()"
            [retryFn]="true"
            (retry)="loadVideo()"
          />
        </div>
      } @else if (video()) {
        <!-- Main Video Area -->
        <div class="lg:col-span-2 flex flex-col">
          <!-- Custom Video Player -->
          <video-player
            [videoUrl]="videoUrl()"
            [posterUrl]="posterUrl()"
          />

          <!-- Video Details -->
          <h1 class="text-lg lg:text-xl font-bold mt-4 text-on-surface line-clamp-2">
            {{ video()!.title }}
          </h1>

          <!-- Channel Info & Actions -->
          <div
            class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3 pb-4 border-b border-divider"
          >
            <div class="flex items-center gap-3">
              <a
                class="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-surface-variant"
                [routerLink]="['/c', ownerUsername()]"
              >
                <img
                  class="w-full h-full object-cover"
                  [src]="ownerAvatar()"
                  [alt]="ownerName()"
                />
              </a>
              <div class="flex flex-col min-w-0">
                <a
                  class="text-sm font-semibold text-on-surface hover:text-accent transition-colors truncate"
                  [routerLink]="['/c', ownerUsername()]"
                >
                  {{ ownerName() }}
                </a>
                <span class="text-xs text-on-surface-variant">
                  {{ ownerSubscribers() }} subscribers
                </span>
              </div>
              <div class="ml-2">
                <app-subscribe-button
                  [channelId]="ownerId()"
                  [initialSubscribed]="isSubscribed()"
                />
              </div>
            </div>

            <!-- Action buttons (Like, Share, etc.) -->
            <div id="like-button-container" class="flex items-center gap-2 self-start sm:self-center">
              <app-like-button
                type="video"
                [targetId]="video()!._id"
                [initialLiked]="isLiked()"
                [initialCount]="video()!.likes"
              />

              <button
                class="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-surface-variant text-sm font-medium rounded-full border border-divider transition-colors"
                (click)="onShare()"
              >
                <span class="material-symbols-rounded text-lg">share</span>
                Share
              </button>
            </div>
          </div>

          <!-- Description Box -->
          <div class="bg-surface border border-divider rounded-global p-4 mt-4">
            <div class="text-sm text-on-surface font-semibold flex gap-2">
              <span>{{ video()!.views | number }} views</span>
              <span>·</span>
              <span>{{ video()!.createdAt | date: 'longDate' }}</span>
            </div>
            <p
              class="text-sm text-on-surface mt-2 whitespace-pre-line leading-relaxed description-text"
              [class.line-clamp-3]="!showFullDescription()"
            >
              {{ video()!.description || 'No description provided.' }}
            </p>
            @if (video()!.description && video()!.description.length > 150) {
              <button
                class="text-xs font-bold text-accent mt-2 hover:underline"
                (click)="toggleDescription()"
              >
                {{ showFullDescription() ? 'Show less' : 'Show more' }}
              </button>
            }
          </div>

          <!-- Comments Section -->
          <div id="comments-section">
            <comments-section [videoId]="video()!._id" />
          </div>
        </div>

        <!-- Related/Sidebar Videos -->
        <div class="flex flex-col gap-4">
          <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider mb-2">Up Next</h2>
          @if (relatedLoading()) {
            @for (s of [1, 2, 3, 4]; track s) {
              <loading-skeleton type="list" />
            }
          } @else if (relatedVideos().length === 0) {
            <p class="text-sm text-on-surface-variant">No related videos found.</p>
          } @else {
            @for (rel of relatedVideos(); track rel._id) {
              <video-card
                layout="compact"
                [video]="rel"
              />
            }
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WatchComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly videoService = inject(VideoService);
  private readonly toast = inject(ToastService);

  readonly video = signal<Video | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly errorMsg = signal('');

  readonly relatedVideos = signal<Video[]>([]);
  readonly relatedLoading = signal(false);

  readonly showFullDescription = signal(false);

  // Mapped Owner / User stats
  readonly ownerName = computed(() => {
    const owner = this.video()?.owner;
    return typeof owner === 'object' && owner ? owner.fullName || owner.username : 'Unknown';
  });

  readonly ownerUsername = computed(() => {
    const owner = this.video()?.owner;
    return typeof owner === 'object' && owner ? owner.username : '';
  });

  readonly ownerAvatar = computed(() => {
    const owner = this.video()?.owner;
    return typeof owner === 'object' && owner
      ? owner.avatar?.url || `https://i.pravatar.cc/36?u=${owner._id}`
      : 'https://i.pravatar.cc/36';
  });

  readonly ownerId = computed(() => {
    const owner = this.video()?.owner;
    return typeof owner === 'object' && owner ? owner._id : '';
  });

  readonly ownerSubscribers = computed(() => {
    const owner = this.video()?.owner;
    if (typeof owner === 'object' && owner) {
      const count = owner.subscriberCount ?? 0;
      if (count >= 1000000) {
        return `${(count / 1000000).toFixed(1)}M`;
      }
      if (count >= 1000) {
        return `${(count / 1000).toFixed(1)}K`;
      }
      return count.toString();
    }
    return '0';
  });

  readonly isSubscribed = signal(false);
  readonly isLiked = signal(false);

  readonly videoUrl = computed(() => this.video()?.videoFile?.url ?? '');
  readonly posterUrl = computed(() => this.video()?.thumbnail?.url ?? '');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const videoId = params.get('videoId');
      if (videoId) {
        this.loadVideo(videoId);
      }
    });

    this.route.queryParamMap.subscribe((params) => {
      const commentId = params.get('commentId');
      const action = params.get('action');

      if (commentId) {
        setTimeout(() => {
          const el = document.getElementById(`comment-${commentId}`) || document.getElementById('comments-section');
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 1000);
      } else if (action === 'like') {
        setTimeout(() => {
          const el = document.getElementById('like-button-container');
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 800);
      }
    });
  }

  loadVideo(videoId = this.route.snapshot.paramMap.get('videoId')!): void {
    this.loading.set(true);
    this.error.set(false);

    this.videoService.getVideoById(videoId).subscribe({
      next: (res) => {
        this.video.set(res.data);
        this.isLiked.set(res.data.isLiked ?? false);
        this.isSubscribed.set(res.data.isSubscribed ?? false);
        this.loading.set(false);
        this.loadRelated(res.data.category);
      },
      error: (err) => {
        this.error.set(true);
        this.errorMsg.set(err?.error?.message ?? 'Failed to load video metadata.');
        this.loading.set(false);
      },
    });
  }

  loadRelated(category: string): void {
    this.relatedLoading.set(true);
    this.videoService.getVideos({ category, limit: 6 }).subscribe({
      next: (res) => {
        // filter out current video
        const current = this.video();
        const list = res.data.videos ?? [];
        this.relatedVideos.set(list.filter((v) => v._id !== current?._id));
        this.relatedLoading.set(false);
      },
      error: () => {
        this.relatedLoading.set(false);
      },
    });
  }

  toggleDescription(): void {
    this.showFullDescription.update((v) => !v);
  }

  onShare(): void {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      this.toast.success('Link copied to clipboard!');
    });
  }
}
