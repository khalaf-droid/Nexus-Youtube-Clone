import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface ChartDataPoint {
  label: string;
  value: number;
}

@Component({
  selector: 'app-analytics-chart',
  imports: [DatePipe, DecimalPipe],
  standalone: true,
  template: `
    <div class="w-full bg-surface border border-divider rounded-xl p-4 md:p-6">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h3 class="text-base font-medium text-on-surface">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="text-sm text-on-surface-variant mt-1">{{ subtitle() }}</p>
          }
        </div>
        <div class="text-right">
          <p class="text-2xl font-bold text-on-surface">{{ totalValue() | number }}</p>
          <p class="text-xs text-on-surface-variant uppercase tracking-wider mt-1">Total</p>
        </div>
      </div>

      <div class="relative w-full h-[250px] md:h-[300px] flex items-end gap-1 md:gap-2">
        @if (data().length === 0) {
          <div
            class="absolute inset-0 flex items-center justify-center text-sm text-on-surface-variant"
          >
            No data available for this period.
          </div>
        } @else {
          <!-- Simple Bar Chart Implementation -->
          @for (point of data(); track point.label) {
            <div class="relative flex-1 h-full group flex flex-col justify-end">
              <!-- Bar -->
              <div
                class="w-full bg-primary/20 hover:bg-primary transition-colors rounded-t-sm"
                [style.height.%]="getPercentage(point.value)"
              ></div>
              <!-- Tooltip -->
              <div
                class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-on-surface text-surface text-xs py-1 px-2 rounded whitespace-nowrap z-tooltip pointer-events-none"
              >
                {{ point.label | date: 'MMM d' }}: {{ point.value | number }}
              </div>
            </div>
          }
        }
      </div>

      <!-- X-Axis Labels (simplified) -->
      @if (data().length > 0) {
        <div class="flex items-center justify-between mt-4 text-xs text-on-surface-variant">
          <span>{{ data()[0].label | date: 'MMM d' }}</span>
          <span>{{ data()[data().length - 1].label | date: 'MMM d' }}</span>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsChartComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly data = input.required<ChartDataPoint[]>();

  readonly totalValue = computed(() => {
    return this.data().reduce((acc, point) => acc + point.value, 0);
  });

  readonly maxValue = computed(() => {
    const max = Math.max(...this.data().map((p) => p.value));
    return max > 0 ? max : 1; // Prevent division by zero
  });

  getPercentage(value: number): number {
    return (value / this.maxValue()) * 100;
  }
}
