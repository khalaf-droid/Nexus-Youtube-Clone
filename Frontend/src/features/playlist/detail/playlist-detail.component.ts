import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  type OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { type Playlist } from '../../../core/models/playlist.model';
import { type User } from '../../../core/models/user.model';
import { PlaylistService } from '../../../core/services/playlist.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { VideoCardComponent } from '../../../shared/components/video-card/video-card.component';

@Component({
  selector: 'app-playlist-detail',
  imports: [
    CommonModule,
    RouterLink,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    VideoCardComponent,
  ],
  standalone: true,
  template: `
    <div
      class="playlist-detail-page max-w-7xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-3 gap-8"
    >
      @if (loading()) {
        <div
          class="lg:col-span-1 bg-surface border border-divider rounded-global p-6 h-80 animate-pulse"
        ></div>
        <div class="lg:col-span-2 space-y-4">
          @for (s of [1, 2, 3]; track s) {
            <loading-skeleton type="list" />
          }
        </div>
      } @else if (playlist()) {
        <!-- Left: Playlist Info Summary Card -->
        <div
          class="lg:col-span-1 flex flex-col bg-surface border border-divider rounded-global overflow-hidden p-6 self-start"
        >
          <div class="relative aspect-video rounded-lg overflow-hidden bg-surface-variant mb-4">
            @if (
              playlist()!.videos &&
              playlist()!.videos.length > 0 &&
              playlist()!.videos[0].thumbnail?.url
            ) {
              <img
                class="w-full h-full object-cover"
                [src]="playlist()!.videos[0].thumbnail.url"
                [alt]="playlist()!.name"
              />
            } @else {
              <div
                class="w-full h-full flex items-center justify-center bg-surface-variant text-on-surface-variant"
              >
                <span class="material-symbols-rounded text-5xl">playlist_play</span>
              </div>
            }
            <div class="absolute inset-0 bg-black/35 flex flex-col justify-end p-4">
              <span class="text-white text-xs font-bold uppercase tracking-wider">Playlist</span>
              <h2 class="text-white text-lg font-bold mt-1 line-clamp-2">{{ playlist()!.name }}</h2>
            </div>
          </div>

          <h3 class="text-sm font-semibold text-on-surface mt-2">{{ ownerName() }}</h3>
          <p class="text-xs text-on-surface-variant mt-1">
            {{ playlist()!.videos?.length ?? 0 }} videos · Updated recently
          </p>
          <p class="text-xs text-on-surface-variant mt-3 leading-relaxed whitespace-pre-line">
            {{ playlist()!.description || 'No description provided.' }}
          </p>

          @if (isOwner() && playlist()!.videos && playlist()!.videos.length > 0) {
            <button
              class="btn-primary w-full py-2.5 mt-5 hover:opacity-90 flex items-center justify-center gap-2"
              [routerLink]="['/watch', playlist()!.videos[0]._id]"
            >
              <span class="material-symbols-rounded text-base">play_arrow</span>
              Play All
            </button>
          }
        </div>

        <!-- Right: Playlist Videos List -->
        <div class="lg:col-span-2 space-y-4">
          @if (!playlist()!.videos || playlist()!.videos.length === 0) {
            <empty-state
              icon="playlist_play"
              title="This playlist has no videos yet"
              description="Add videos to your playlist while browsing videos."
            />
          } @else {
            <div class="flex flex-col gap-4">
              @for (video of playlist()!.videos; track video._id) {
                <div class="flex items-center gap-3 group/playlist border-b border-divider/50 pb-4">
                  <span
                    class="text-xs text-on-surface-variant font-bold w-6 text-center select-none"
                    >{{ $index + 1 }}</span
                  >

                  <div class="flex-1 min-w-0">
                    <video-card
                      layout="list"
                      [video]="video"
                    />
                  </div>

                  @if (isOwner()) {
                    <button
                      class="p-2 hover:bg-surface-variant hover:text-error rounded-full shrink-0 transition-colors opacity-0 group-hover/playlist:opacity-100"
                      title="Remove from playlist"
                      (click)="removeVideo(video._id)"
                    >
                      <span class="material-symbols-rounded text-lg">delete</span>
                    </button>
                  }
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly playlistService = inject(PlaylistService);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);

  readonly playlist = signal<Playlist | null>(null);
  readonly loading = signal(true);

  readonly isOwner = computed(() => {
    const user = this.auth.currentUser();
    const play = this.playlist();
    if (!user || !play) return false;
    const pOwner = play.owner;
    return typeof pOwner === 'object' && pOwner ? pOwner._id === user._id : pOwner === user._id;
  });

  readonly ownerName = computed(() => {
    const owner = this.playlist()?.owner;
    if (typeof owner === 'object' && owner) {
      return (owner as User).fullName || (owner as User).username || 'Unknown';
    }
    return 'Unknown';
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const playlistId = params.get('playlistId');
      if (playlistId) {
        this.loadPlaylist(playlistId);
      }
    });
  }

  loadPlaylist(playlistId: string): void {
    this.loading.set(true);
    this.playlistService.getPlaylistById(playlistId).subscribe({
      next: (res) => {
        this.playlist.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load playlist');
        this.loading.set(false);
      },
    });
  }

  removeVideo(videoId: string): void {
    const play = this.playlist();
    if (!play) return;

    this.playlistService.removeVideoFromPlaylist(play._id, videoId).subscribe({
      next: (res) => {
        this.playlist.set(res.data);
        this.toast.success('Video removed from playlist');
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to remove video');
      },
    });
  }
}
