import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { type ChannelProfile } from '../../../core/models/channel.model';
import { type Playlist } from '../../../core/models/playlist.model';
import { ChannelService } from '../../../core/services/channel.service';
import { PlaylistService } from '../../../core/services/playlist.service';
import { ToastService } from '../../../core/services/toast.service';
import { ChannelHeaderComponent } from '../../../shared/components/channel-header/channel-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-channel-playlists',
  imports: [
    CommonModule,
    RouterLink,
    ChannelHeaderComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
  ],
  standalone: true,
  template: `
    <div class="channel-playlists-page">
      @if (loading() && !profile()) {
        <div class="max-w-7xl mx-auto p-6 space-y-6">
          <loading-skeleton
            type="custom"
            customClass="h-48 w-full rounded-b-xl"
          />
        </div>
      } @else if (profile()) {
        <channel-header [channel]="profile()!" />

        <div class="max-w-7xl mx-auto px-4 md:px-6 py-6">
          @if (playlistsLoading()) {
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              @for (s of [1, 2, 3]; track s) {
                <loading-skeleton type="video-card" />
              }
            </div>
          } @else if (playlists().length === 0) {
            <empty-state
              icon="playlist_play"
              title="No playlists created"
              description="This creator has not created any public playlists yet."
            />
          } @else {
            <!-- Playlists Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              @for (playlist of playlists(); track playlist._id) {
                <a
                  class="group block cursor-pointer"
                  [routerLink]="['/playlist', playlist._id]"
                >
                  <!-- Cover Thumbnail -->
                  <div
                    class="relative aspect-video rounded-lg overflow-hidden bg-surface-variant border border-divider"
                  >
                    @if (
                      playlist.videos &&
                      playlist.videos.length > 0 &&
                      playlist.videos[0].thumbnail?.url
                    ) {
                      <img
                        class="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        [src]="playlist.videos[0].thumbnail.url"
                        [alt]="playlist.name"
                      />
                    } @else {
                      <div
                        class="w-full h-full flex items-center justify-center bg-surface-variant text-on-surface-variant"
                      >
                        <span class="material-symbols-rounded text-4xl">playlist_play</span>
                      </div>
                    }

                    <!-- Count Overlay -->
                    <div
                      class="absolute bottom-0 right-0 top-0 w-1/3 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white"
                    >
                      <span class="text-lg font-bold">{{ playlist.videos?.length ?? 0 }}</span>
                      <span class="material-symbols-rounded">playlist_play</span>
                    </div>
                  </div>

                  <!-- Playlist Details -->
                  <div class="mt-3">
                    <h3
                      class="text-sm font-semibold text-on-surface group-hover:text-accent transition-colors line-clamp-1"
                    >
                      {{ playlist.name }}
                    </h3>
                    <p class="text-xs text-on-surface-variant mt-1 truncate">Updated recently</p>
                  </div>
                </a>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelPlaylistsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly channelService = inject(ChannelService);
  private readonly playlistService = inject(PlaylistService);
  private readonly toast = inject(ToastService);

  readonly profile = signal<ChannelProfile | null>(null);
  readonly playlists = signal<Playlist[]>([]);
  readonly loading = signal(true);
  readonly playlistsLoading = signal(true);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const username = params.get('username');
      if (username) {
        this.loadProfileAndPlaylists(username);
      }
    });
  }

  loadProfileAndPlaylists(username: string): void {
    this.loading.set(true);
    this.channelService.getChannel(username).subscribe({
      next: (res) => {
        this.profile.set(res.data);
        this.loading.set(false);
        this.loadPlaylists();
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load channel info');
        this.loading.set(false);
      },
    });
  }

  loadPlaylists(): void {
    const prof = this.profile();
    if (!prof) return;

    this.playlistsLoading.set(true);
    // Fetch playlists belonging to this user
    this.playlistService.getPlaylistsByUserId(prof._id).subscribe({
      next: (res) => {
        this.playlists.set(res.data ?? []);
        this.playlistsLoading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load playlists');
        this.playlistsLoading.set(false);
      },
    });
  }
}
