import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { type Playlist } from '../../../core/models/playlist.model';

@Component({
  selector: 'app-playlist-card',
  imports: [RouterLink, DatePipe],
  standalone: true,
  template: `
    <div
      class="group cursor-pointer"
      [routerLink]="['/playlist', playlist()._id]"
    >
      <div class="relative aspect-video rounded-lg overflow-hidden bg-surface-variant">
        @if (getFirstVideo()?.thumbnail?.url) {
          <img
            class="w-full h-full object-cover transition-transform duration-250 group-hover:scale-105"
            loading="lazy"
            [src]="getFirstVideo().thumbnail.url"
            [alt]="playlist().name"
          />
        } @else if (getFirstVideo()?.videoFile?.url) {
          <video
            class="w-full h-full object-cover transition-transform duration-250 group-hover:scale-105"
            [src]="getFirstVideo().videoFile.url"
            muted
            preload="metadata"
          ></video>
        } @else {
          <div class="w-full h-full flex items-center justify-center bg-surface-variant">
            <span class="material-symbols-rounded text-4xl text-on-surface-variant"
              >playlist_play</span
            >
          </div>
        }

        <div
          class="absolute inset-y-0 right-0 w-1/3 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-sm"
        >
          <span class="material-symbols-rounded text-2xl mb-1">playlist_play</span>
          <span class="text-xs font-medium">{{ getVideoCount() }} videos</span>
        </div>

        <div
          class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
        >
          <span class="material-symbols-rounded text-4xl text-white">play_arrow</span>
        </div>
      </div>

      <div class="mt-3">
        <h3
          class="text-sm font-medium line-clamp-2 group-hover:text-accent transition-colors duration-150"
        >
          {{ playlist().name }}
        </h3>
        <p class="text-xs text-on-surface-variant mt-1">
          Updated {{ playlist().updatedAt | date: 'mediumDate' }}
        </p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaylistCardComponent {
  readonly playlist = input.required<Playlist>();

  getVideoCount(): number {
    return this.playlist().videos?.length || 0;
  }

  getFirstVideo(): any {
    const videos = this.playlist().videos;
    if (videos && videos.length > 0 && typeof videos[0] === 'object' && videos[0] !== null) {
      return videos[0];
    }
    return null;
  }
}
