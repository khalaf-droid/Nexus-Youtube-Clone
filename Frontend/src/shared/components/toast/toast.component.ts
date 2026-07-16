import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ToastService, type ToastType } from '../../../core/services/toast.service';

const TOAST_ICONS: Record<ToastType, string> = {
  success: 'check_circle',
  error: 'error',
  warning: 'warning',
  info: 'info',
};

const TOAST_CLASSES: Record<ToastType, string> = {
  success: 'border-success text-success',
  error: 'border-error text-error',
  warning: 'border-warning text-warning',
  info: 'border-info text-info',
};

@Component({
  selector: 'app-toast',
  imports: [NgClass],
  standalone: true,
  template: `
    @for (toast of toasts(); track toast.id) {
      <div
        class="pointer-events-auto flex items-start gap-3 min-w-[280px] max-w-sm bg-surface border rounded-global p-4 shadow-overlay animate-slide-up"
        role="alert"
        aria-live="polite"
        [ngClass]="toastClass(toast.type)"
      >
        <span class="material-symbols-rounded text-xl shrink-0 mt-0.5">{{
          toastIcon(toast.type)
        }}</span>
        <p class="text-sm text-on-surface flex-1">{{ toast.message }}</p>
        <button
          class="shrink-0 hover:opacity-70 transition-opacity text-on-surface-variant"
          aria-label="Dismiss"
          (click)="dismiss(toast.id)"
        >
          <span class="material-symbols-rounded text-base">close</span>
        </button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed top-4 right-4 z-notification flex flex-col gap-2 pointer-events-none',
  },
})
export class ToastContainerComponent {
  private readonly toastService = inject(ToastService);
  readonly toasts = this.toastService.toasts;

  toastIcon(type: ToastType): string {
    return TOAST_ICONS[type];
  }

  toastClass(type: ToastType): string {
    return TOAST_CLASSES[type];
  }

  dismiss(id: number): void {
    this.toastService.dismiss(id);
  }
}
