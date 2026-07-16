import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  template: `
    <div
      class="relative w-full border-2 border-dashed rounded-xl transition-colors duration-200 p-8 flex flex-col items-center justify-center text-center"
      [class.border-primary]="isDragging() || file()"
      [class.bg-primary]="isDragging() || file()"
      [style.background-opacity]="isDragging() || file() ? '0.05' : '1'"
      [class.border-divider]="!isDragging() && !file()"
      [class.bg-surface-variant]="!isDragging() && !file()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
    >
      @if (!file()) {
        <div
          class="w-16 h-16 rounded-full bg-surface flex items-center justify-center text-primary mb-4 shadow-sm"
        >
          <span class="material-symbols-rounded text-3xl">{{ icon() }}</span>
        </div>
        <h3 class="text-lg font-medium text-on-surface mb-1">{{ title() }}</h3>
        <p class="text-sm text-on-surface-variant mb-6">{{ subtitle() }}</p>

        <button
          type="button"
          class="btn-primary relative overflow-hidden"
          (click)="fileInput.click()"
        >
          <span>Select File</span>
          <input
            #fileInput
            type="file"
            class="hidden"
            [accept]="accept()"
            (change)="onFileSelected($event)"
          />
        </button>
      } @else {
        <div class="w-full flex items-center justify-between bg-surface p-4 rounded-lg shadow-sm">
          <div class="flex items-center gap-4 truncate">
            <div
              class="w-12 h-12 rounded bg-surface-variant flex items-center justify-center text-primary shrink-0"
            >
              <span class="material-symbols-rounded">{{ fileTypeIcon() }}</span>
            </div>
            <div class="truncate text-left">
              <p class="text-sm font-medium text-on-surface truncate">{{ file()!.name }}</p>
              <p class="text-xs text-on-surface-variant mt-0.5">{{ formatBytes(file()!.size) }}</p>
            </div>
          </div>
          <button
            type="button"
            class="p-2 text-on-surface-variant hover:text-error transition-colors rounded-full hover:bg-surface-variant ml-4 shrink-0"
            (click)="clearFile($event, fileInput)"
          >
            <span class="material-symbols-rounded">delete</span>
          </button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileUploadComponent {
  readonly accept = input<string>('video/*');
  readonly title = input<string>('Drag and drop video files to upload');
  readonly subtitle = input<string>('Your videos will be private until you publish them.');
  readonly icon = input<string>('upload_file');
  readonly fileChange = output<File | null>();

  readonly file = signal<File | null>(null);
  readonly isDragging = signal(false);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.handleFile(event.dataTransfer.files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  clearFile(event: Event, inputEl: HTMLInputElement): void {
    event.stopPropagation();
    this.file.set(null);
    this.fileChange.emit(null);
    inputEl.value = '';
  }

  private handleFile(f: File): void {
    // Basic validation could go here
    this.file.set(f);
    this.fileChange.emit(f);
  }

  fileTypeIcon(): string {
    const type = this.file()?.type || '';
    if (type.startsWith('image/')) return 'image';
    if (type.startsWith('video/')) return 'movie';
    return 'draft';
  }

  formatBytes(bytes: number, decimals = 2): string {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  }
}
