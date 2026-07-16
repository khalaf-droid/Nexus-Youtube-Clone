import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';

import { type Playlist } from '../../../core/models/playlist.model';
import { PlaylistService } from '../../../core/services/playlist.service';
import { ToastService } from '../../../core/services/toast.service';

export interface AddToPlaylistData {
  videoId: string;
}

@Component({
  selector: 'app-add-to-playlist-dialog',
  imports: [FormsModule],
  standalone: true,
  template: `
    <div class="p-6 w-[400px] max-w-full">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-on-surface">Save to playlist</h2>
        <button
          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant transition-colors"
          (click)="close()"
        >
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>

      <div class="max-h-[300px] overflow-y-auto mb-4 custom-scrollbar">
        @if (isLoading()) {
          <div class="flex justify-center p-4">
            <span class="material-symbols-rounded animate-spin text-primary"
              >progress_activity</span
            >
          </div>
        } @else {
          @for (playlist of playlists(); track playlist._id) {
            <label
              class="flex items-center gap-3 p-3 hover:bg-surface-variant rounded-lg cursor-pointer transition-colors group"
            >
              <input
                type="checkbox"
                class="w-5 h-5 rounded border-divider text-primary focus:ring-primary focus:ring-offset-surface bg-transparent cursor-pointer"
                [checked]="isVideoInPlaylist(playlist)"
                (change)="togglePlaylist(playlist, $event)"
              />
              <span
                class="text-sm font-medium text-on-surface group-hover:text-accent transition-colors flex-1 truncate"
                >{{ playlist.name }}</span
              >
              <span class="material-symbols-rounded text-sm text-on-surface-variant">{{
                playlist.isPublic ? 'public' : 'lock'
              }}</span>
            </label>
          } @empty {
            <p class="text-sm text-on-surface-variant text-center p-4">
              You don't have any playlists yet.
            </p>
          }
        }
      </div>

      @if (!showCreateForm()) {
        <button
          class="flex items-center gap-2 text-sm font-medium text-primary hover:text-accent p-2 rounded transition-colors w-full justify-center"
          (click)="showCreateForm.set(true)"
        >
          <span class="material-symbols-rounded">add</span>
          Create new playlist
        </button>
      } @else {
        <div class="mt-4 pt-4 border-t border-divider">
          <input
            type="text"
            placeholder="Name"
            class="w-full bg-surface-variant border border-divider rounded-lg px-3 py-2 text-sm text-on-surface focus:border-primary outline-none transition-colors mb-3"
            [(ngModel)]="newPlaylistName"
          />
          <select
            class="w-full bg-surface-variant border border-divider rounded-lg px-3 py-2 text-sm text-on-surface focus:border-primary outline-none transition-colors mb-4"
            [(ngModel)]="newPlaylistPrivacy"
          >
            <option [ngValue]="true">Public</option>
            <option [ngValue]="false">Private</option>
          </select>
          <div class="flex justify-end gap-2">
            <button
              class="px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-variant rounded-full transition-colors"
              (click)="showCreateForm.set(false)"
            >
              Cancel
            </button>
            <button
              class="px-4 py-2 text-sm font-medium bg-primary text-on-primary hover:bg-primary/90 rounded-full transition-colors disabled:opacity-50"
              [disabled]="!newPlaylistName.trim() || isCreating()"
              (click)="createPlaylist()"
            >
              Create
            </button>
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddToPlaylistDialogComponent implements OnInit {
  readonly data = inject<AddToPlaylistData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<AddToPlaylistDialogComponent>);
  readonly playlistService = inject(PlaylistService);
  readonly toast = inject(ToastService);

  readonly playlists = signal<Playlist[]>([]);
  readonly isLoading = signal(true);
  readonly showCreateForm = signal(false);
  readonly isCreating = signal(false);

  newPlaylistName = '';
  newPlaylistPrivacy = true;

  ngOnInit(): void {
    this.loadPlaylists();
  }

  loadPlaylists(): void {
    this.isLoading.set(true);
    this.playlistService
      .getUserPlaylists()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.playlists.set(res.data);
          }
        },
        error: () => this.toast.error('Failed to load playlists'),
      });
  }

  isVideoInPlaylist(playlist: Playlist): boolean {
    if (!playlist.videos || playlist.videos.length === 0) return false;

    return playlist.videos.some((v) => {
      if (typeof v === 'string') return v === this.data.videoId;
      return v._id === this.data.videoId;
    });
  }

  togglePlaylist(playlist: Playlist, event: Event): void {
    const input = event.target as HTMLInputElement;
    const isChecked = input.checked;

    if (isChecked) {
      this.playlistService.addVideoToPlaylist(playlist._id, this.data.videoId).subscribe({
        next: () => this.toast.success(`Added to ${playlist.name}`),
        error: () => {
          input.checked = false;
          this.toast.error('Failed to add video');
        },
      });
    } else {
      this.playlistService.removeVideoFromPlaylist(playlist._id, this.data.videoId).subscribe({
        next: () => this.toast.success(`Removed from ${playlist.name}`),
        error: () => {
          input.checked = true;
          this.toast.error('Failed to remove video');
        },
      });
    }
  }

  createPlaylist(): void {
    const name = this.newPlaylistName.trim();
    if (!name) return;

    this.isCreating.set(true);
    this.playlistService
      .createPlaylist({ name, description: '', isPublic: this.newPlaylistPrivacy })
      .pipe(finalize(() => this.isCreating.set(false)))
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.playlists.update((p) => [res.data, ...p]);
            this.showCreateForm.set(false);
            this.newPlaylistName = '';
            this.newPlaylistPrivacy = true;

            // Automatically add video to newly created playlist
            this.playlistService.addVideoToPlaylist(res.data._id, this.data.videoId).subscribe({
              next: () => this.toast.success(`Added to ${res.data.name}`),
            });
          }
        },
        error: () => this.toast.error('Failed to create playlist'),
      });
  }

  close(): void {
    this.dialogRef.close();
  }
}
