import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { type ConfirmDialogData } from '../../../core/services/dialog.service';

@Component({
  selector: 'confirm-dialog',
  imports: [NgClass],
  standalone: true,
  template: `
    <div class="p-6 min-w-[320px] max-w-md bg-surface rounded-global">
      <h2 class="text-lg font-semibold text-on-surface mb-3">{{ data.title }}</h2>
      <p class="text-sm text-on-surface-variant mb-6">{{ data.message }}</p>
      <div class="flex gap-3 justify-end">
        @if (data.cancelLabel !== undefined && data.cancelLabel !== null) {
          <button
            class="px-4 py-2 text-sm font-medium text-on-surface bg-surface-variant rounded-lg hover:opacity-80 transition-opacity"
            (click)="dialogRef.close(false)"
          >
            {{ data.cancelLabel || 'Cancel' }}
          </button>
        }
        <button
          class="px-4 py-2 text-sm font-medium rounded-lg transition-opacity hover:opacity-80"
          [ngClass]="data.destructive ? 'bg-error text-white' : 'bg-primary text-on-primary'"
          (click)="dialogRef.close(true)"
        >
          {{ data.confirmLabel || 'Confirm' }}
        </button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  readonly data: ConfirmDialogData = inject(MAT_DIALOG_DATA);
}
