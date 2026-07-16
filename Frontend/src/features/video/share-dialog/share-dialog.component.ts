import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { type ShareLinks } from '../../../core/models/video.model';
import { ToastService } from '../../../core/services/toast.service';

export interface ShareDialogData {
  videoId: string;
  videoTitle: string;
  shareLinks?: ShareLinks;
  url: string;
}

@Component({
  selector: 'app-share-dialog',
  standalone: true,
  template: `
    <div class="p-6 w-[400px] max-w-full">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-on-surface">Share</h2>
        <button
          class="p-2 hover:bg-surface-variant rounded-full text-on-surface-variant transition-colors"
          (click)="close()"
        >
          <span class="material-symbols-rounded">close</span>
        </button>
      </div>

      <!-- Social Links (Mock UI for now since actual integration depends on platform) -->
      <div class="flex items-center gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        <button class="flex flex-col items-center gap-2 shrink-0 group">
          <div
            class="w-14 h-14 rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] flex items-center justify-center group-hover:bg-[#1DA1F2]/20 transition-colors"
          >
            <span class="material-symbols-rounded text-2xl">share</span>
          </div>
          <span class="text-xs font-medium text-on-surface">Twitter</span>
        </button>
        <button class="flex flex-col items-center gap-2 shrink-0 group">
          <div
            class="w-14 h-14 rounded-full bg-[#1877F2]/10 text-[#1877F2] flex items-center justify-center group-hover:bg-[#1877F2]/20 transition-colors"
          >
            <span class="material-symbols-rounded text-2xl">share</span>
          </div>
          <span class="text-xs font-medium text-on-surface">Facebook</span>
        </button>
        <button class="flex flex-col items-center gap-2 shrink-0 group">
          <div
            class="w-14 h-14 rounded-full bg-[#25D366]/10 text-[#25D366] flex items-center justify-center group-hover:bg-[#25D366]/20 transition-colors"
          >
            <span class="material-symbols-rounded text-2xl">chat</span>
          </div>
          <span class="text-xs font-medium text-on-surface">WhatsApp</span>
        </button>
        <button class="flex flex-col items-center gap-2 shrink-0 group">
          <div
            class="w-14 h-14 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center group-hover:bg-surface-variant/80 transition-colors"
          >
            <span class="material-symbols-rounded text-2xl">mail</span>
          </div>
          <span class="text-xs font-medium text-on-surface">Email</span>
        </button>
      </div>

      <!-- Copy Link -->
      <div class="flex items-center gap-2 bg-surface-variant p-2 rounded-lg border border-divider">
        <input
          type="text"
          readonly
          class="flex-1 bg-transparent border-none outline-none text-sm text-on-surface px-2 truncate"
          [value]="data.url"
        />
        <button
          class="px-4 py-2 bg-primary text-on-primary text-sm font-medium rounded-full hover:bg-primary/90 transition-colors shrink-0"
          (click)="copyLink()"
        >
          Copy
        </button>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareDialogComponent {
  readonly data = inject<ShareDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<ShareDialogComponent>);
  readonly toast = inject(ToastService);

  close(): void {
    this.dialogRef.close();
  }

  copyLink(): void {
    navigator.clipboard
      .writeText(this.data.url)
      .then(() => {
        this.toast.success('Link copied to clipboard');
      })
      .catch(() => {
        this.toast.error('Failed to copy link');
      });
  }
}
