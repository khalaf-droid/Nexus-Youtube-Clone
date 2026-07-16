import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

import { ClickOutsideDirective } from '../../directives/click-outside.directive';

export interface DateRange {
  startDate: string;
  endDate: string;
}

@Component({
  selector: 'app-date-range-picker',
  imports: [DatePipe, ClickOutsideDirective],
  standalone: true,
  template: `
    <div
      class="relative"
      appClickOutside
      (clickOutside)="isOpen.set(false)"
    >
      <button
        class="flex items-center gap-2 px-4 py-2 bg-surface border border-divider rounded-lg hover:bg-surface-variant transition-colors"
        (click)="isOpen.set(!isOpen())"
      >
        <span class="material-symbols-rounded text-on-surface-variant text-sm">calendar_today</span>
        <span class="text-sm font-medium text-on-surface">
          {{ value()?.startDate | date: 'MMM d, y' }} - {{ value()?.endDate | date: 'MMM d, y' }}
        </span>
        <span
          class="material-symbols-rounded text-on-surface-variant text-sm transition-transform"
          [class.rotate-180]="isOpen()"
          >expand_more</span
        >
      </button>

      @if (isOpen()) {
        <div
          class="absolute right-0 top-full mt-2 w-64 bg-surface border border-divider rounded-xl shadow-lg z-dropdown py-2"
        >
          <div
            class="px-4 py-2 text-xs font-medium text-on-surface-variant uppercase tracking-wider"
          >
            Quick Select
          </div>
          <button
            class="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-variant transition-colors"
            (click)="selectPreset(7)"
          >
            Last 7 days
          </button>
          <button
            class="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-variant transition-colors"
            (click)="selectPreset(28)"
          >
            Last 28 days
          </button>
          <button
            class="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-variant transition-colors"
            (click)="selectPreset(90)"
          >
            Last 90 days
          </button>
          <button
            class="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-variant transition-colors"
            (click)="selectPreset(365)"
          >
            Last 365 days
          </button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRangePickerComponent {
  readonly value = input.required<DateRange>();
  readonly rangeChange = output<DateRange>();

  readonly isOpen = signal(false);

  selectPreset(days: number): void {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);

    this.rangeChange.emit({
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    });
    this.isOpen.set(false);
  }
}
