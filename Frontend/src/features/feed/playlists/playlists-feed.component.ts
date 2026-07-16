import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { type Playlist } from '../../../core/models/playlist.model';
import { DialogService } from '../../../core/services/dialog.service';
import { PlaylistService } from '../../../core/services/playlist.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-playlists-feed',
  imports: [CommonModule, RouterLink, FormsModule, SkeletonLoaderComponent, EmptyStateComponent],
  standalone: true,
  template: `
    <div class="playlists-feed-page max-w-7xl mx-auto p-4 lg:p-6">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-xl font-bold text-on-surface flex items-center gap-2">
          <span class="material-symbols-rounded text-primary">playlist_play</span>
          My Playlists
        </h1>
        <button
          class="btn-primary flex items-center gap-2"
          (click)="showCreateModal.set(true)"
        >
          <span class="material-symbols-rounded text-base">add</span>
          Create Playlist
        </button>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (s of [1, 2, 3]; track s) {
            <loading-skeleton type="video-card" />
          }
        </div>
      } @else if (playlists().length === 0) {
        <empty-state
          icon="playlist_add"
          title="Create your first playlist"
          description="Group your favorite videos together. Click the button to start."
          actionLabel="Create Playlist"
          (action)="showCreateModal.set(true)"
        />
      } @else {
        <!-- Playlists Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (playlist of playlists(); track playlist._id) {
            <a
              class="group block cursor-pointer"
              [routerLink]="['/playlist', playlist._id]"
            >
              <!-- Thumbnail preview wrapper -->
              <div
                class="relative aspect-video rounded-lg overflow-hidden bg-surface-variant border border-divider"
              >
                @if (
                  playlist.videos && playlist.videos.length > 0 && playlist.videos[0].thumbnail?.url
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

                <!-- Count indicator overlay -->
                <div
                  class="absolute bottom-0 right-0 top-0 w-1/3 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white"
                >
                  <span class="text-lg font-bold">{{ playlist.videos?.length ?? 0 }}</span>
                  <span class="material-symbols-rounded">playlist_play</span>
                </div>
              </div>

              <div class="mt-3 relative pr-8">
                <h3
                  class="text-sm font-semibold text-on-surface group-hover:text-accent transition-colors line-clamp-1"
                >
                  {{ playlist.name }}
                </h3>
                <p class="text-xs text-on-surface-variant mt-1">
                  {{ playlist.isPublic ? 'Public' : 'Private' }}
                </p>
                <button
                  class="absolute top-0 right-0 p-1.5 rounded-full hover:bg-surface-variant text-on-surface-variant transition-colors opacity-0 group-hover:opacity-100"
                  aria-label="Delete playlist"
                  title="Delete playlist"
                  (click)="deletePlaylist($event, playlist._id)"
                >
                  <span class="material-symbols-rounded text-xl">delete</span>
                </button>
              </div>
            </a>
          }
        </div>
      }

      <!-- Create Playlist Modal Backdrop -->
      @if (showCreateModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <!-- Backdrop click to close -->
          <div
            class="fixed inset-0 bg-black/65"
            (click)="closeModal()"
          ></div>

          <!-- Modal box -->
          <div
            class="bg-surface border border-divider rounded-global shadow-overlay p-6 w-full max-w-md z-10 animate-scale-in"
          >
            <h2 class="text-lg font-bold text-on-surface mb-4">Create New Playlist</h2>

            <form
              class="space-y-4"
              (ngSubmit)="onCreatePlaylist()"
            >
              <div>
                <label
                  for="playlist-name"
                  class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
                  >Playlist Name</label
                >
                <input
                  id="playlist-name"
                  type="text"
                  name="newName"
                  placeholder="Enter playlist name"
                  class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
                  required
                  [(ngModel)]="newName"
                />
              </div>

              <div>
                <label
                  for="playlist-desc"
                  class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
                  >Description (Optional)</label
                >
                <textarea
                  id="playlist-desc"
                  name="newDesc"
                  placeholder="Enter description"
                  class="w-full bg-background border border-divider rounded-lg text-sm text-on-surface p-3 outline-none focus:border-accent"
                  rows="3"
                  [(ngModel)]="newDesc"
                ></textarea>
              </div>

              <div class="flex items-center gap-2 pt-2">
                <input
                  id="playlist-public"
                  type="checkbox"
                  name="isPublic"
                  class="w-4 h-4 accent-primary rounded cursor-pointer"
                  [(ngModel)]="isPublic"
                />
                <label
                  for="playlist-public"
                  class="text-sm text-on-surface select-none cursor-pointer"
                  >Make playlist public</label
                >
              </div>

              <div class="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  class="px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-variant rounded-lg transition-colors"
                  (click)="closeModal()"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="btn-primary px-5 py-2 text-sm font-semibold"
                  [disabled]="!newName.trim() || creating()"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistsFeedComponent implements OnInit {
  private readonly playlistService = inject(PlaylistService);
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(DialogService);

  readonly playlists = signal<Playlist[]>([]);
  readonly loading = signal(true);
  readonly showCreateModal = signal(false);

  newName = '';
  newDesc = '';
  isPublic = false;
  readonly creating = signal(false);

  ngOnInit(): void {
    this.loadPlaylists();
  }

  loadPlaylists(): void {
    this.loading.set(true);
    this.playlistService.getUserPlaylists().subscribe({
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

  closeModal(): void {
    this.showCreateModal.set(false);
    this.newName = '';
    this.newDesc = '';
    this.isPublic = false;
  }

  onCreatePlaylist(): void {
    if (!this.newName.trim()) return;

    this.creating.set(true);
    this.playlistService
      .createPlaylist({
        name: this.newName.trim(),
        description: this.newDesc.trim() || undefined,
        isPublic: this.isPublic,
      })
      .subscribe({
        next: (res) => {
          this.playlists.update((list) => [...list, res.data]);
          this.toast.success('Playlist created successfully!');
          this.creating.set(false);
          this.closeModal();
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to create playlist');
          this.creating.set(false);
        },
      });
  }

  deletePlaylist(event: Event, playlistId: string): void {
    event.preventDefault();
    event.stopPropagation();

    this.dialog
      .confirm({
        title: 'Delete Playlist',
        message: 'Are you sure you want to delete this playlist? This cannot be undone.',
        confirmLabel: 'Delete',
        cancelLabel: 'Cancel',
        destructive: true,
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          this.playlistService.deletePlaylist(playlistId).subscribe({
            next: () => {
              this.playlists.update((list) => list.filter((p) => p._id !== playlistId));
              this.toast.success('Playlist deleted');
            },
            error: () => {
              this.toast.error('Failed to delete playlist');
            },
          });
        }
      });
  }
}
