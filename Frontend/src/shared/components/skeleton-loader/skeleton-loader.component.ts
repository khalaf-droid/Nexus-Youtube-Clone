import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SkeletonType = 'video-card' | 'list' | 'detail' | 'text' | 'avatar' | 'custom';

@Component({
  selector: 'loading-skeleton',
  imports: [NgClass],
  standalone: true,
  template: `
    @if (type() === 'video-card') {
      <div class="animate-pulse">
        <div class="aspect-video bg-surface-variant rounded-lg"></div>
        <div class="flex gap-3 mt-3">
          <div class="w-9 h-9 rounded-full bg-surface-variant shrink-0"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-surface-variant rounded w-4/5"></div>
            <div class="h-3 bg-surface-variant rounded w-3/5"></div>
            <div class="h-3 bg-surface-variant rounded w-2/5"></div>
          </div>
        </div>
      </div>
    }

    @if (type() === 'list') {
      <div class="animate-pulse flex gap-4">
        <div class="w-44 aspect-video bg-surface-variant rounded-lg shrink-0"></div>
        <div class="flex-1 space-y-2 pt-1">
          <div class="h-4 bg-surface-variant rounded w-4/5"></div>
          <div class="h-3 bg-surface-variant rounded w-3/5"></div>
          <div class="h-3 bg-surface-variant rounded w-2/5"></div>
          <div class="h-3 bg-surface-variant rounded w-3/4 mt-2"></div>
        </div>
      </div>
    }

    @if (type() === 'detail') {
      <div class="animate-pulse space-y-4">
        <div class="aspect-video bg-surface-variant rounded-xl"></div>
        <div class="space-y-2">
          <div class="h-6 bg-surface-variant rounded w-3/4"></div>
          <div class="h-4 bg-surface-variant rounded w-1/2"></div>
        </div>
        <div class="flex gap-4">
          <div class="w-12 h-12 rounded-full bg-surface-variant"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-surface-variant rounded w-1/3"></div>
            <div class="h-3 bg-surface-variant rounded w-1/4"></div>
          </div>
        </div>
      </div>
    }

    @if (type() === 'text') {
      <div class="animate-pulse space-y-2">
        @for (line of lines(); track $index) {
          <div
            class="h-4 bg-surface-variant rounded"
            [ngClass]="line"
          ></div>
        }
      </div>
    }

    @if (type() === 'avatar') {
      <div class="animate-pulse">
        <div
          class="rounded-full bg-surface-variant"
          [ngClass]="sizeClass()"
        ></div>
      </div>
    }

    @if (type() === 'custom') {
      <div
        class="animate-pulse bg-surface-variant rounded"
        [ngClass]="customClass()"
      ></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonLoaderComponent {
  readonly type = input<SkeletonType>('video-card');
  readonly lines = input<string[]>(['w-full', 'w-4/5', 'w-3/5']);
  readonly sizeClass = input<string>('w-10 h-10');
  readonly customClass = input<string>('h-20 w-full');
}
