import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { type Video } from '../../../core/models/video.model';

@Component({
  selector: 'app-video-table',
  imports: [RouterLink, DatePipe, DecimalPipe],
  standalone: true,
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr
            class="border-b border-divider text-xs text-on-surface-variant uppercase tracking-wider"
          >
            <th class="p-4 font-medium">Video</th>
            <th class="p-4 font-medium">Visibility</th>
            <th class="p-4 font-medium">Date</th>
            <th class="p-4 font-medium text-right">Views</th>
            <th class="p-4 font-medium text-right">Likes</th>
            <th class="p-4 font-medium text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (video of videos(); track video._id) {
            <tr class="border-b border-divider hover:bg-surface-variant/50 transition-colors group">
              <td class="p-4">
                <div
                  class="flex items-center gap-4 cursor-pointer"
                  [routerLink]="['/watch', video._id]"
                >
                  <div
                    class="relative w-24 aspect-video rounded overflow-hidden bg-surface-variant shrink-0"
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
                    <span
                      class="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded"
                    >
                      {{ formatDuration(video.duration) }}
                    </span>
                  </div>
                  <div class="min-w-0 max-w-[300px]">
                    <h4
                      class="text-sm font-medium text-on-surface truncate group-hover:text-accent transition-colors"
                    >
                      {{ video.title }}
                    </h4>
                    <p class="text-xs text-on-surface-variant truncate mt-1">
                      {{ video.description || 'No description' }}
                    </p>
                  </div>
                </div>
              </td>
              <td class="p-4">
                <span
                  class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                  [class.bg-success]="video.isPublished"
                  [class.text-on-surface]="video.isPublished"
                  [class.bg-surface-variant]="!video.isPublished"
                  [class.text-on-surface-variant]="!video.isPublished"
                >
                  {{ video.isPublished ? 'Public' : 'Private' }}
                </span>
              </td>
              <td class="p-4 text-sm text-on-surface-variant">
                {{ video.createdAt | date: 'MMM d, y' }}
              </td>
              <td class="p-4 text-sm text-on-surface text-right">
                {{ video.views | number }}
              </td>
              <td class="p-4 text-sm text-on-surface text-right">
                {{ video.likes | number }}
              </td>
              <td class="p-4 text-center">
                <div
                  class="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <button
                    class="p-1.5 hover:bg-surface rounded text-on-surface-variant"
                    title="Edit"
                    [routerLink]="['/studio/video', video._id, 'edit']"
                  >
                    <span class="material-symbols-rounded text-sm">edit</span>
                  </button>
                  <button
                    class="p-1.5 hover:bg-surface rounded text-error"
                    title="Delete"
                    (click)="delete.emit(video._id)"
                  >
                    <span class="material-symbols-rounded text-sm">delete</span>
                  </button>
                </div>
              </td>
            </tr>
          } @empty {
            <tr>
              <td
                colspan="6"
                class="p-8 text-center text-on-surface-variant"
              >
                No videos found. Upload your first video!
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoTableComponent {
  readonly videos = input.required<Video[]>();
  readonly delete = output<string>();

  formatDuration(seconds: number): string {
    if (!seconds) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
