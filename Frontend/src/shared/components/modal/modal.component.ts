import { animate, style, transition, trigger } from '@angular/animations';
import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  full: 'max-w-[95vw]',
};

/**
 * Nexus Modal Component
 *
 * A standalone, OnPush modal with:
 * - Backdrop click-to-close (configurable)
 * - Escape key handler
 * - Smooth fade + scale animations
 * - Five size variants (sm | md | lg | xl | full)
 * - ARIA roles for accessibility
 *
 * Usage:
 *   <app-modal [isOpen]="showModal()" (closed)="showModal.set(false)">
 *     <ng-content />
 *   </app-modal>
 */
@Component({
  selector: 'app-modal',
  imports: [NgClass],
  standalone: true,
  template: `
    @if (isOpen()) {
      <!-- Backdrop -->
      <div
        @backdropAnim
        class="fixed inset-0 z-modal bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        [attr.aria-label]="title() || 'Modal dialog'"
        (click)="onBackdropClick($event)"
        (keydown)="onBackdropClick($event)"
      >
        <!-- Panel -->
        <div
          #panel
          @panelAnim
          class="relative w-full bg-surface border border-divider rounded-2xl shadow-2xl overflow-hidden"
          role="document"
          [ngClass]="sizeClass()"
          (click)="$event.stopPropagation()"
        >
          <!-- Header -->
          @if (title() || showCloseButton()) {
            <div class="flex items-center justify-between px-6 py-4 border-b border-divider">
              @if (title()) {
                <h2 class="text-base font-semibold text-on-surface tracking-wide">{{ title() }}</h2>
              } @else {
                <span></span>
              }
              @if (showCloseButton()) {
                <button
                  type="button"
                  class="w-8 h-8 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-variant transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  aria-label="Close modal"
                  (click)="close()"
                >
                  <span class="material-symbols-rounded text-xl">close</span>
                </button>
              }
            </div>
          }

          <!-- Body -->
          <div class="px-6 py-5 text-on-surface overflow-y-auto max-h-[70vh]">
            <ng-content />
          </div>

          <!-- Footer slot -->
          <ng-content select="[modal-footer]" />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscKey()',
  },
  animations: [
    trigger('backdropAnim', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 })),
      ]),
      transition(':leave', [animate('150ms ease-in', style({ opacity: 0 }))]),
    ]),
    trigger('panelAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.92) translateY(-12px)' }),
        animate(
          '220ms cubic-bezier(0.34,1.56,0.64,1)',
          style({ opacity: 1, transform: 'scale(1) translateY(0)' }),
        ),
      ]),
      transition(':leave', [
        animate('160ms ease-in', style({ opacity: 0, transform: 'scale(0.94) translateY(-8px)' })),
      ]),
    ]),
  ],
})
export class ModalComponent {
  /** Controls modal visibility */
  readonly isOpen = input<boolean>(false);

  /** Optional title in the header bar */
  readonly title = input<string>('');

  /** Whether to show the × close button. Default: true */
  readonly showCloseButton = input<boolean>(true);

  /** Whether clicking the backdrop closes the modal. Default: true */
  readonly closeOnBackdrop = input<boolean>(true);

  /** Panel width variant */
  readonly size = input<ModalSize>('md');

  /** Emitted when the modal is closed by any trigger */
  readonly closed = output<void>();

  readonly sizeClass = computed(() => SIZE_CLASSES[this.size()]);

  onEscKey(): void {
    if (this.isOpen()) {
      this.close();
    }
  }

  onBackdropClick(event: MouseEvent | KeyboardEvent): void {
    if (this.closeOnBackdrop() && event.target === event.currentTarget) {
      this.close();
    }
  }

  close(): void {
    this.closed.emit();
  }
}
