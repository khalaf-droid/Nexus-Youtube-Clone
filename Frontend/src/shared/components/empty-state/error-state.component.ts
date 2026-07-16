import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'error-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div class="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mb-6">
        <span class="material-symbols-rounded text-4xl text-error">error_outline</span>
      </div>
      <h2 class="text-lg font-semibold text-on-surface mb-2">Something went wrong</h2>
      <p class="text-sm text-on-surface-variant mb-6 max-w-sm">{{ message() }}</p>
      @if (retryFn()) {
        <button
          class="btn-primary px-6 py-2.5 hover:opacity-90 transition-opacity"
          (click)="retry.emit()"
        >
          <span class="flex items-center gap-2">
            <span class="material-symbols-rounded text-base">refresh</span>
            Try again
          </span>
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {
  readonly message = input<string>('An unexpected error occurred. Please try again.');
  readonly retryFn = input<boolean>(false);
  readonly retry = output<void>();
}
