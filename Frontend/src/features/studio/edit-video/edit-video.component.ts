import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { type Video } from '../../../core/models/video.model';
import { ToastService } from '../../../core/services/toast.service';
import { VideoService } from '../../../core/services/video.service';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-edit-video',
  imports: [CommonModule, ReactiveFormsModule, SkeletonLoaderComponent],
  standalone: true,
  template: `
    <div class="edit-video-page max-w-2xl mx-auto space-y-8 pb-12">
      <!-- Header -->
      <div class="text-center sm:text-left">
        <h1
          class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-600 drop-shadow-sm"
        >
          Edit Video Details
        </h1>
        <p class="text-sm text-on-surface-variant mt-2 font-medium">
          Refine your video's metadata and visibility settings.
        </p>
      </div>

      <div
        class="bg-surface/80 backdrop-blur-md border border-divider/50 shadow-2xl rounded-2xl p-6 sm:p-8 relative overflow-hidden"
      >
        <!-- Decorative subtle gradient -->
        <div
          class="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 blur-3xl rounded-full pointer-events-none"
        ></div>

        @if (loading()) {
          <div class="space-y-6 relative z-10">
            <loading-skeleton
              type="text"
              [lines]="[
                'w-full h-24 rounded-xl',
                'w-full h-12 rounded-xl',
                'w-full h-32 rounded-xl',
              ]"
            />
          </div>
        } @else if (video()) {
          <form
            class="space-y-6 relative z-10"
            [formGroup]="editForm"
            (ngSubmit)="onSave()"
          >
            <!-- Video Preview & New Thumbnail -->
            <div
              class="flex flex-col sm:flex-row gap-6 p-4 bg-background/50 border border-divider rounded-xl"
            >
              <div
                class="w-full sm:w-48 aspect-video rounded-lg overflow-hidden bg-surface-variant shrink-0 border border-divider relative group"
              >
                @if (thumbPreviewUrl() || video()!.thumbnail?.url) {
                  <img
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    [src]="thumbPreviewUrl() || video()!.thumbnail?.url"
                    [alt]="video()!.title"
                  />
                } @else {
                  <video
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    [src]="video()!.videoFile.url"
                    muted
                    preload="metadata"
                  ></video>
                }
                <div
                  class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 cursor-pointer"
                  (click)="thumbInput.click()"
                >
                  <span class="material-symbols-rounded text-white text-3xl drop-shadow-md"
                    >photo_camera</span
                  >
                </div>
              </div>

              <div class="flex-1 flex flex-col justify-center space-y-2">
                <div>
                  <span class="text-xs font-bold text-amber-500 uppercase tracking-wider"
                    >Current Video</span
                  >
                  <h3 class="text-base font-bold text-on-surface line-clamp-2 mt-1">
                    {{ video()!.title }}
                  </h3>
                </div>

                <button
                  type="button"
                  class="self-start text-xs font-bold px-3 py-1.5 bg-surface hover:bg-surface-variant border border-divider rounded-lg transition-colors flex items-center gap-1.5"
                  (click)="thumbInput.click()"
                >
                  <span class="material-symbols-rounded text-[16px]">image</span>
                  Change Thumbnail
                </button>
                <input
                  #thumbInput
                  type="file"
                  accept="image/*"
                  class="hidden"
                  (change)="onThumbFileSelected($event)"
                />
                @if (thumbFile()) {
                  <span class="text-xs text-green-500 font-medium"
                    >New thumbnail selected: {{ thumbFile()!.name }}</span
                  >
                }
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
                class="px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 rounded-xl shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center min-w-[140px]"
                [disabled]="editForm.invalid || saving()"
              >
                @if (saving()) {
                  <span
                    class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"
                  ></span>
                  Saving...
                } @else {
                  Save Changes
                }
              </button>
            </div>
          </form>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditVideoComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly videoService = inject(VideoService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly editForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    category: ['', Validators.required],
    visibility: ['public', Validators.required],
  });

  readonly video = signal<Video | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);

  readonly thumbFile = signal<File | null>(null);
  readonly thumbPreviewUrl = signal<string | null>(null);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const videoId = params.get('videoId');
      if (videoId) {
        this.loadVideo(videoId);
      }
    });
  }

  loadVideo(videoId: string): void {
    this.loading.set(true);
    this.videoService.getVideoById(videoId).subscribe({
      next: (res) => {
        const vid = res.data;
        this.video.set(vid);

        this.editForm.patchValue({
          title: vid.title,
          description: vid.description ?? '',
          category: vid.category,
          visibility: vid.isPublished ? 'public' : 'private',
        });

        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load video details');
        this.loading.set(false);
        void this.router.navigate(['/studio/content']);
      },
    });
  }

  onThumbFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      this.thumbFile.set(file);
      // Create object URL for preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.thumbPreviewUrl.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  cancel(): void {
    void this.router.navigate(['/studio/content']);
  }

  onSave(): void {
    const vid = this.video();
    if (!vid || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    const { title, description, category, visibility } = this.editForm.getRawValue();
    const isPublished = visibility === 'public';

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('isPublished', String(isPublished));

    if (this.thumbFile()) {
      formData.append('thumbnail', this.thumbFile()!);
    }

    this.videoService.updateVideo(vid._id, formData).subscribe({
      next: () => {
        this.toast.success('Video details updated successfully!');
        this.saving.set(false);
        void this.router.navigate(['/studio/content']);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to save changes');
        this.saving.set(false);
      },
    });
  }
}
