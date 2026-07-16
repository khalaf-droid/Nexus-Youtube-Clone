import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div class="w-20 h-20 rounded-full bg-surface-variant flex items-center justify-center mb-6">
        <span class="material-symbols-rounded text-4xl text-on-surface-variant">{{ icon() }}</span>
      </div>
      <h2 class="text-lg font-semibold text-on-surface mb-2">{{ title() }}</h2>
      @if (description()) {
        <p class="text-sm text-on-surface-variant mb-6 max-w-sm">{{ description() }}</p>
      }
      @if (actionLabel()) {
        <button
          class="btn-primary px-6 py-2.5 hover:opacity-90 active:opacity-75 transition-opacity"
          (click)="action.emit()"
        >
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  readonly icon = input<string>('inbox');
  readonly title = input<string>('Nothing here yet');
  readonly description = input<string>('');
  readonly actionLabel = input<string>('');
  readonly action = output<void>();
}
