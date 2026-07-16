import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { type User } from '../../../core/models/user.model';
import { type Video } from '../../../core/models/video.model';
import { CompactNumberPipe } from '../../pipes/compact-number.pipe';
import { RelativeTimePipe } from '../../pipes/relative-time.pipe';

export type VideoCardLayout = 'grid' | 'list' | 'compact';

@Component({
  selector: 'video-card',
  imports: [RouterLink, CompactNumberPipe, RelativeTimePipe],
  standalone: true,
  template: `
    @if (layout() === 'grid') {
      <div
        class="group cursor-pointer flex flex-col h-full w-full"
        [routerLink]="['/watch', video()._id]"
        (mouseenter)="onHover()"
        (mouseleave)="onLeave()"
      >
        <!-- Thumbnail -->
        <div class="relative aspect-video w-full rounded-lg overflow-hidden bg-surface-variant shrink-0">
          @if (video().thumbnail?.url) {
            <img
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
              [src]="video().thumbnail!.url"
              [alt]="video().title"
            />
          } @else {
            <video
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              [src]="video().videoFile.url"
              muted
              preload="metadata"
            ></video>
          }
          <!-- Hover Video Preview -->
          @if (isHovering() && video().videoFile?.url) {
            <video
              class="absolute inset-0 w-full h-full object-cover z-10"
              autoplay
              muted
              loop
              playsinline
              [src]="video().videoFile!.url"
            ></video>
          }
          <span
            class="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded font-medium"
          >
            {{ formatDuration(video().duration) }}
          </span>
        </div>
        <!-- Metadata -->
        <div class="flex gap-3 mt-3 flex-1">
          <div class="w-9 h-9 rounded-full overflow-hidden shrink-0 bg-surface-variant">
            <img
              class="w-full h-full object-cover"
              loading="lazy"
              [src]="ownerAvatar()"
              [alt]="ownerName()"
            />
          </div>
          <div class="flex-1 min-w-0">
            <h3
              class="text-sm font-medium line-clamp-2 group-hover:text-accent transition-colors duration-150 h-10"
            >
              {{ video().title }}
            </h3>
            <p class="text-xs text-on-surface-variant mt-1 truncate">{{ ownerName() }}</p>
            <p class="text-xs text-on-surface-variant">
              {{ video().views | compactNumber }} views · {{ video().createdAt | relativeTime }}
            </p>
          </div>
        </div>
      </div>
    }

    @if (layout() === 'list') {
      <div
        class="group flex gap-4 cursor-pointer"
        [routerLink]="['/watch', video()._id]"
        (mouseenter)="onHover()"
        (mouseleave)="onLeave()"
      >
        <!-- Thumbnail -->
        <div
          class="relative w-44 shrink-0 aspect-video rounded-lg overflow-hidden bg-surface-variant"
        >
          @if (video().thumbnail?.url) {
            <img
              class="w-full h-full object-cover transition-transform duration-250 group-hover:scale-105"
              loading="lazy"
              [src]="video().thumbnail!.url"
              [alt]="video().title"
            />
          } @else {
            <video
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              [src]="video().videoFile.url"
              muted
              preload="metadata"
            ></video>
          }
          <!-- Hover Video Preview -->
          @if (isHovering() && video().videoFile?.url) {
            <video
              class="absolute inset-0 w-full h-full object-cover z-10"
              autoplay
              muted
              loop
              playsinline
              [src]="video().videoFile!.url"
            ></video>
          }
          <span
            class="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded"
          >
            {{ formatDuration(video().duration) }}
          </span>
        </div>
        <!-- Metadata -->
        <div class="flex-1 min-w-0 pr-8 relative">
          <h3 class="text-sm font-medium line-clamp-2 group-hover:text-accent transition-colors">
            {{ video().title }}
          </h3>
          <p class="text-xs text-on-surface-variant mt-1">{{ ownerName() }}</p>
          <p class="text-xs text-on-surface-variant">
            {{ video().views | compactNumber }} views · {{ video().createdAt | relativeTime }}
          </p>
          @if (video().description) {
            <p class="text-xs text-on-surface-variant mt-2 line-clamp-2">
              {{ video().description }}
            </p>
          }
          @if (showRemove()) {
            <button
              class="absolute top-0 right-0 p-1.5 rounded-full hover:bg-surface-variant text-on-surface-variant transition-colors"
              aria-label="Remove video"
              title="Remove"
              (click)="onRemoveClick($event)"
            >
              <span class="material-symbols-rounded text-xl">close</span>
            </button>
          }
        </div>
      </div>
    }

    @if (layout() === 'compact') {
      <div
        class="group flex gap-3 cursor-pointer"
        [routerLink]="['/watch', video()._id]"
      >
        <!-- Thumbnail -->
        <div class="relative w-28 shrink-0 aspect-video rounded overflow-hidden bg-surface-variant">
          @if (video().thumbnail?.url) {
            <img
              class="w-full h-full object-cover"
              loading="lazy"
              [src]="video().thumbnail!.url"
              [alt]="video().title"
            />
          } @else {
            <video
              class="w-full h-full object-cover"
              [src]="video().videoFile.url"
              muted
              preload="metadata"
            ></video>
          }
          <span
            class="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded"
          >
            {{ formatDuration(video().duration) }}
          </span>
        </div>
        <!-- Metadata -->
        <div class="flex-1 min-w-0">
          <h3 class="text-xs font-medium line-clamp-2 group-hover:text-accent transition-colors">
            {{ video().title }}
          </h3>
          <p class="text-[10px] text-on-surface-variant mt-0.5">{{ ownerName() }}</p>
          <p class="text-[10px] text-on-surface-variant">
            {{ video().views | compactNumber }} views · {{ video().createdAt | relativeTime }}
          </p>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoCardComponent {
  readonly video = input.required<Video>();
  readonly layout = input<VideoCardLayout>('grid');
  readonly showRemove = input<boolean>(false);
  readonly removeClick = output<void>();

  readonly isHovering = signal(false);
  private hoverTimeout: any;

  onHover(): void {
    this.hoverTimeout = setTimeout(() => {
      this.isHovering.set(true);
    }, 700); // 700ms delay like real YouTube
  }

  onLeave(): void {
    clearTimeout(this.hoverTimeout);
    this.isHovering.set(false);
  }

  readonly ownerName = computed(() => {
    const owner = this.video().owner;
    if (typeof owner === 'object' && owner !== null) {
      return (owner as User).fullName || (owner as User).username || 'Unknown';
    }
    return 'Unknown';
  });

  readonly ownerAvatar = computed(() => {
    const owner = this.video().owner;
    if (typeof owner === 'object' && owner !== null) {
      return (owner as User).avatar?.url || `https://i.pravatar.cc/36?u=${(owner as User)._id}`;
    }
    return 'https://i.pravatar.cc/36';
  });

  onRemoveClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.removeClick.emit();
  }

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
