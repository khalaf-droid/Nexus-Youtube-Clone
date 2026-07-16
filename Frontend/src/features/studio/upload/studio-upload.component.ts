import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ToastService } from '../../../core/services/toast.service';
import { VideoService } from '../../../core/services/video.service';

@Component({
  selector: 'app-studio-upload',
  imports: [CommonModule, ReactiveFormsModule],
  standalone: true,
  template: `
    <div class="studio-upload max-w-2xl mx-auto space-y-8 pb-12">
      <!-- Header -->
      <div class="text-center sm:text-left">
        <h1
          class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-600 drop-shadow-sm"
        >
          Upload Video
        </h1>
        <p class="text-sm text-on-surface-variant mt-2 font-medium">
          Publish a new video to your Nexus channel.
        </p>
      </div>

      <div
        class="bg-surface/80 backdrop-blur-md border border-divider/50 shadow-2xl rounded-2xl p-6 sm:p-8 relative overflow-hidden"
      >
        <!-- Decorative subtle gradient -->
        <div
          class="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 blur-3xl rounded-full pointer-events-none"
        ></div>

        @if (uploading()) {
          <!-- Upload Spinner Area -->
          <div class="flex flex-col items-center justify-center py-16 space-y-6">
            <div class="relative w-24 h-24 flex items-center justify-center">
              <div class="absolute inset-0 border-4 border-amber-500/20 rounded-full"></div>
              <div
                class="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"
              ></div>
              <span class="material-symbols-rounded text-4xl text-amber-500 animate-pulse"
                >cloud_upload</span
              >
            </div>
            <div class="text-center">
              <h2 class="text-lg font-bold text-on-surface">Uploading your masterpiece...</h2>
              <p class="text-sm text-on-surface-variant mt-2 max-w-sm mx-auto">
                Please do not close this tab. We are processing your video and thumbnail.
              </p>
            </div>
          </div>
        } @else {
          <!-- Upload Form -->
          <form
            class="space-y-6 relative z-10"
            [formGroup]="uploadForm"
            (ngSubmit)="onSubmit()"
          >
            <!-- File Selectors Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Video File Input -->
              <div class="space-y-2">
                <label
                  class="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
                  >Video File <span class="text-red-500">*</span></label
                >
                <div
                  class="group relative border-2 border-dashed border-divider hover:border-amber-500/50 bg-background/50 hover:bg-amber-500/5 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
                  (click)="videoInput.click()"
                >
                  <div
                    class="w-12 h-12 rounded-full bg-surface shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300"
                  >
                    <span class="material-symbols-rounded text-2xl text-amber-500">movie</span>
                  </div>
                  <span class="text-sm text-on-surface font-semibold text-center line-clamp-2">
                    {{ videoFile() ? videoFile()!.name : 'Select Video (MP4/WebM)' }}
                  </span>
                  @if (!videoFile()) {
                    <span class="text-xs text-on-surface-variant mt-1">Click to browse</span>
                  }
                </div>
                <input
                  #videoInput
                  type="file"
                  accept="video/*"
                  class="hidden"
                  (change)="onVideoFileSelected($event)"
                />
              </div>

              <!-- Thumbnail Input -->
              <div class="space-y-2">
                <label
                  class="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
                  >Thumbnail (Optional)</label
                >
                <div
                  class="group relative border-2 border-dashed border-divider hover:border-amber-500/50 bg-background/50 hover:bg-amber-500/5 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
                  (click)="thumbInput.click()"
                >
                  <div
                    class="w-12 h-12 rounded-full bg-surface shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300"
                  >
                    <span class="material-symbols-rounded text-2xl text-amber-500">image</span>
                  </div>
                  <span class="text-sm text-on-surface font-semibold text-center line-clamp-2">
                    {{ thumbFile() ? thumbFile()!.name : 'Select Thumbnail (JPG/PNG)' }}
                  </span>
                  @if (!thumbFile()) {
                    <span class="text-xs text-on-surface-variant mt-1">Click to browse</span>
                  }
                </div>
                <input
                  #thumbInput
                  type="file"
                  accept="image/*"
                  class="hidden"
                  (change)="onThumbFileSelected($event)"
                />
              </div>
            </div>

            <!-- Title -->
            <div class="space-y-2">
              <label
                for="title"
                class="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
                >Title <span class="text-red-500">*</span></label
              >
              <input
                id="title"
                type="text"
                formControlName="title"
                placeholder="Enter a captivating title..."
                class="w-full h-12 px-4 bg-background border border-divider rounded-xl text-sm text-on-surface outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-200"
              />
            </div>

            <!-- Description -->
            <div class="space-y-2">
              <label
                for="description"
                class="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
                >Description</label
              >
              <textarea
                id="description"
                formControlName="description"
                placeholder="Tell viewers what your video is about..."
                class="w-full bg-background border border-divider rounded-xl text-sm text-on-surface p-4 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all duration-200 resize-y"
                rows="4"
              ></textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <!-- Category -->
              <div class="space-y-2">
                <label
                  for="category"
                  class="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
                  >Category <span class="text-red-500">*</span></label
                >
                <div class="relative">
                  <select
                    id="category"
                    formControlName="category"
                    class="w-full h-12 px-4 bg-background border border-divider rounded-xl text-sm text-on-surface outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 appearance-none transition-all duration-200"
                  >
                    <option
                      value=""
                      disabled
                    >
                      Choose a category
                    </option>
                    <option value="Music">Music</option>
                    <option value="Gaming">Gaming</option>
                    <option value="News">News</option>
                    <option value="Sports">Sports</option>
                    <option value="Education">Education</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Technology">Technology</option>
                    <option value="Cooking">Cooking</option>
                  </select>
                  <span
                    class="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                    >expand_more</span
                  >
                </div>
              </div>

              <!-- Visibility -->
              <div class="space-y-2">
                <label
                  for="visibility"
                  class="block text-xs font-bold text-on-surface-variant uppercase tracking-wider"
                  >Visibility <span class="text-red-500">*</span></label
                >
                <div class="relative">
                  <select
                    id="visibility"
                    formControlName="visibility"
                    class="w-full h-12 px-4 bg-background border border-divider rounded-xl text-sm text-on-surface outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 appearance-none transition-all duration-200"
                  >
                    <option value="public">Public</option>
                    <option value="unlisted">Unlisted</option>
                    <option value="private">Private</option>
                  </select>
                  <span
                    class="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                    >expand_more</span
                  >
                </div>
              </div>
            </div>

            <!-- Action buttons -->
            <div class="flex items-center justify-end gap-3 pt-6 border-t border-divider mt-6">
              <button
                type="button"
                class="px-5 py-2.5 text-sm font-bold text-on-surface hover:bg-surface-variant rounded-xl transition-colors"
                (click)="cancel()"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 rounded-xl shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                [disabled]="uploadForm.invalid || !videoFile()"
              >
                Upload Video
              </button>
            </div>
          </form>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioUploadComponent {
  private readonly fb = inject(FormBuilder);
  private readonly videoService = inject(VideoService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly uploadForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    category: ['', Validators.required],
    visibility: ['public', Validators.required],
  });

  readonly videoFile = signal<File | null>(null);
  readonly thumbFile = signal<File | null>(null);
  readonly uploading = signal(false);

  onVideoFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.videoFile.set(file);
      // Auto populate title from file name without extension
      if (!this.uploadForm.controls.title.value) {
        const name = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        this.uploadForm.patchValue({ title: name });
      }
    }
  }

  onThumbFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.thumbFile.set(file);
    }
  }

  cancel(): void {
    void this.router.navigate(['/studio/content']);
  }

  onSubmit(): void {
    if (this.uploadForm.invalid || !this.videoFile()) {
      this.uploadForm.markAllAsTouched();
      return;
    }

    const { title, description, category, visibility } = this.uploadForm.getRawValue();
    const isPublished = visibility === 'public';

    const formData = new FormData();
    formData.append('videoFile', this.videoFile()!);
    if (this.thumbFile()) {
      formData.append('thumbnail', this.thumbFile()!);
    }
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('isPublished', String(isPublished));

    this.uploading.set(true);

    this.videoService.publishVideo(formData).subscribe({
      next: () => {
        this.toast.success('Video uploaded successfully!');
        this.uploading.set(false);
        void this.router.navigate(['/studio/content']);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to upload video');
        this.uploading.set(false);
      },
    });
  }
}
