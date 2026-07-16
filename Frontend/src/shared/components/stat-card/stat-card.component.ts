import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <div class="card p-4 flex items-center justify-between">
      <div>
        <p class="text-xs text-on-surface-variant font-medium uppercase tracking-wider mb-1">
          {{ label() }}
        </p>
        <h3 class="text-2xl font-bold text-on-surface">{{ value() }}</h3>
        @if (trend()) {
          <p
            class="text-xs mt-1 font-medium flex items-center gap-1"
            [class.text-success]="trend()! > 0"
            [class.text-error]="trend()! < 0"
            [class.text-on-surface-variant]="trend() === 0"
          >
            <span class="material-symbols-rounded text-[14px]">
              {{ trend()! > 0 ? 'trending_up' : trend()! < 0 ? 'trending_down' : 'trending_flat' }}
            </span>
            {{ Math.abs(trend()!) }}% from last month
          </p>
        }
      </div>
      @if (icon()) {
        <div
          class="w-12 h-12 rounded-full bg-surface-variant flex items-center justify-center text-primary"
        >
          <span class="material-symbols-rounded text-2xl">{{ icon() }}</span>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input<string>();
  readonly trend = input<number>();

  protected readonly Math = Math;
}
