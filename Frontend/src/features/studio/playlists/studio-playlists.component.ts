import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { type Playlist } from '../../../core/models/playlist.model';
import { PlaylistService } from '../../../core/services/playlist.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-studio-playlists',
  imports: [CommonModule, RouterLink, SkeletonLoaderComponent, EmptyStateComponent],
  standalone: true,
  template: `
    <div class="studio-playlists space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold text-on-surface">Channel Playlists</h1>
          <p class="text-sm text-on-surface-variant mt-1">
            Manage and view playlists created on this channel.
          </p>
        </div>
        <a
          routerLink="/studio/playlists/create"
          class="btn-primary flex items-center gap-1.5 px-4 py-2"
        >
          <span class="material-symbols-rounded text-base">add</span>
          Create Playlist
        </a>
      </div>

      <div class="bg-surface border border-divider rounded-global overflow-hidden shadow-dark">
        @if (loading()) {
          <div class="p-6 space-y-4">
            @for (s of [1, 2]; track s) {
              <loading-skeleton type="list" />
            }
          </div>
        } @else if (playlists().length === 0) {
          <empty-state
            icon="playlist_play"
            title="No playlists found"
            description="Create custom playlists to group related videos on your feed page."
          />
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr
                  class="border-b border-divider text-xs font-semibold text-on-surface-variant uppercase tracking-wider bg-surface-container"
                >
                  <th class="p-4 w-1/2">Playlist</th>
                  <th class="p-4">Videos Count</th>
                  <th class="p-4">Visibility</th>
                  <th class="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (playlist of playlists(); track playlist._id) {
                  <tr class="border-b border-divider hover:bg-surface-variant/40 transition-colors">
                    <td class="p-4">
                      <div class="flex items-center gap-3">
                        <div
                          class="w-16 aspect-video bg-surface-variant rounded overflow-hidden flex items-center justify-center border border-divider shrink-0"
                        >
                          @if (
                            playlist.videos &&
                            playlist.videos.length > 0 &&
                            playlist.videos[0].thumbnail?.url
                          ) {
                            <img
                              class="w-full h-full object-cover"
                              [src]="playlist.videos[0].thumbnail.url"
                              [alt]="playlist.name"
                            />
                          } @else {
                            <span class="material-symbols-rounded text-2xl text-on-surface-variant"
                              >playlist_play</span
                            >
                          }
                        </div>
                        <div class="min-w-0">
                          <span class="text-sm font-semibold text-on-surface block truncate">{{
                            playlist.name
                          }}</span>
                          <span class="text-xs text-on-surface-variant line-clamp-1 mt-0.5">{{
                            playlist.description || 'No description'
                          }}</span>
                        </div>
                      </div>
                    </td>

                    <td class="p-4 text-sm text-on-surface">
                      {{ playlist.videos?.length ?? 0 }}
                    </td>

                    <td class="p-4 text-sm">
                      <span
                        class="px-2.5 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="
                          playlist.isPublic
                            ? 'bg-success/15 text-success'
                            : 'bg-on-surface-variant/10 text-on-surface-variant'
                        "
                      >
                        {{ playlist.isPublic ? 'Public' : 'Private' }}
                      </span>
                    </td>

                    <td class="p-4 text-right">
                      <div class="flex items-center justify-end gap-1">
                        <a
                          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant hover:text-on-surface transition-colors"
                          title="View playlist"
                          [routerLink]="['/playlist', playlist._id]"
                        >
                          <span class="material-symbols-rounded text-lg">visibility</span>
                        </a>
                        <a
                          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant hover:text-on-surface transition-colors"
                          title="Edit playlist"
                          [routerLink]="['/studio/playlists/edit', playlist._id]"
                        >
                          <span class="material-symbols-rounded text-lg">edit</span>
                        </a>
                        <button
                          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant hover:text-error transition-colors"
                          title="Delete playlist"
                          (click)="deletePlaylist(playlist._id)"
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
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioPlaylistsComponent implements OnInit {
  private readonly playlistService = inject(PlaylistService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly playlists = signal<Playlist[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.loadPlaylists();
  }

  loadPlaylists(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    this.loading.set(true);
    this.playlistService.getPlaylistsByUserId(user._id).subscribe({
      next: (res) => {
        this.playlists.set(res.data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load playlists');
        this.loading.set(false);
      },
    });
  }

  deletePlaylist(playlistId: string): void {
    if (confirm('Are you sure you want to delete this playlist?')) {
      this.playlistService.deletePlaylist(playlistId).subscribe({
        next: () => {
          this.playlists.update((list) => list.filter((p) => p._id !== playlistId));
          this.toast.success('Playlist deleted successfully');
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to delete playlist');
        },
      });
    }
  }
}
