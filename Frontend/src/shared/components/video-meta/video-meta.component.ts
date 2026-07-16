import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

import { type Video } from '../../../core/models/video.model';

@Component({
  selector: 'app-video-meta',
  imports: [DatePipe, DecimalPipe],
  standalone: true,
  template: `
    <div
      class="bg-surface-variant rounded-xl p-3 md:p-4 mt-4 transition-colors hover:bg-surface-variant/80 cursor-pointer"
      [class.cursor-default]="!isExpandable()"
      (click)="toggleExpand()"
    >
      <div class="flex items-center gap-2 text-sm font-medium text-on-surface mb-2">
        <span>{{ video().views | number }} views</span>
        <span>·</span>
        <span>{{ video().createdAt | date: 'mediumDate' }}</span>
        @if (video().tags && video().tags.length > 0) {
          <div class="flex gap-1 ml-2">
            @for (tag of video().tags; track tag) {
              <span class="text-accent text-xs">#{{ tag }}</span>
            }
          </div>
        }
      </div>

      <div
        class="text-sm text-on-surface whitespace-pre-wrap"
        [class.line-clamp-3]="!expanded()"
      >
        {{ video().description || 'No description provided.' }}
      </div>

      @if (isExpandable()) {
        <button
          class="mt-2 text-sm font-medium text-on-surface"
          (click)="toggleExpand(); $event.stopPropagation()"
        >
          {{ expanded() ? 'Show less' : 'Show more' }}
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoMetaComponent {
  readonly video = input.required<Video>();
  readonly expanded = signal(false);

  toggleExpand(): void {
    if (this.isExpandable()) {
      this.expanded.update((e) => !e);
    }
  }

  isExpandable(): boolean {
    const desc = this.video().description;
    return !!desc && desc.length > 200;
  }
}
