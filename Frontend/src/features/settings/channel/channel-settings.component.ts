import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  type OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../../core/auth/auth.service';
import { ChannelService } from '../../../core/services/channel.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-channel-settings',
  imports: [CommonModule, FormsModule],
  standalone: true,
  template: `
    <div class="channel-settings space-y-6">
      <div>
        <h1 class="text-xl font-bold text-on-surface">Channel Settings</h1>
        <p class="text-sm text-on-surface-variant mt-1">
          Configure your channel description, banner, and tags.
        </p>
      </div>

      <!-- Channel Banner Update -->
      <div class="bg-surface border border-divider rounded-global p-6 space-y-4">
        <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider">Channel Banner</h2>
        <div class="space-y-4">
          <div
            class="relative w-full h-32 sm:h-40 bg-surface-variant border border-divider rounded-lg overflow-hidden flex items-center justify-center"
          >
            @if (coverUrl()) {
              <img
                alt="Banner preview"
                class="w-full h-full object-cover"
                [src]="coverUrl()"
              />
            } @else {
              <span class="material-symbols-rounded text-4xl text-on-surface-variant opacity-20"
                >landscape</span
              >
            }
          </div>
          <div class="flex items-center gap-3">
            <label
              for="banner-upload"
              class="px-4 py-2 border border-divider text-xs font-semibold rounded-lg bg-surface hover:bg-surface-variant cursor-pointer text-on-surface flex items-center gap-1.5"
            >
              <span class="material-symbols-rounded text-base">upload</span>
              Upload Banner
            </label>
            <input
              id="banner-upload"
              type="file"
              accept="image/*"
              class="hidden"
              (change)="onBannerSelected($event)"
            />
            @if (currentUser()?.coverImage?.url) {
              <button
                type="button"
                class="px-4 py-2 border border-error/50 text-xs font-semibold rounded-lg bg-error/10 hover:bg-error/20 text-error flex items-center gap-1.5 transition-colors"
                (click)="onDeleteBanner()"
              >
                <span class="material-symbols-rounded text-base">delete</span>
                Remove
              </button>
            }
            @if (bannerUploading()) {
              <span class="text-xs text-on-surface-variant animate-pulse">Uploading...</span>
            }
          </div>
        </div>
      </div>

      <!-- Channel Details Form -->
      <div class="bg-surface border border-divider rounded-global p-6">
        <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider mb-4">
          Channel Details
        </h2>

        <form
          class="space-y-4"
          (ngSubmit)="onSaveChannel()"
        >
          <div>
            <label
              for="channel-desc"
              class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
              >Channel Description</label
            >
            <textarea
              id="channel-desc"
              name="description"
              placeholder="Tell viewers about your channel..."
              class="w-full bg-background border border-divider rounded-lg text-sm text-on-surface p-3 outline-none focus:border-accent"
              rows="4"
              [(ngModel)]="description"
            ></textarea>
          </div>

          <div>
            <label
              for="channel-tags"
              class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
              >Channel Tags (Comma separated)</label
            >
            <input
              id="channel-tags"
              type="text"
              name="tagsString"
              placeholder="gaming, coding, tutorials"
              class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
              [(ngModel)]="tagsString"
            />
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              class="btn-primary px-6 py-2.5 text-sm font-semibold"
              [disabled]="saving()"
            >
              {{ saving() ? 'Saving...' : 'Save Channel' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelSettingsComponent implements OnInit {
  private readonly channelService = inject(ChannelService);
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly currentUser = this.auth.currentUser;

  description = '';
  tagsString = '';
  readonly bannerUploading = signal(false);
  readonly saving = signal(false);

  readonly coverUrl = computed(() => {
    return this.currentUser()?.coverImage?.url ?? '';
  });

  ngOnInit(): void {
    const user = this.currentUser();
    if (user) {
      this.description = user.channelDescription ?? '';
      this.tagsString = user.channelTags?.join(', ') ?? '';
    }
  }

  onBannerSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('coverImage', file);

    this.bannerUploading.set(true);
    this.userService.updateCoverImage(formData).subscribe({
      next: (res) => {
        this.auth.updateUser(res.data);
        this.toast.success('Channel banner updated successfully!');
        this.bannerUploading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to update channel banner');
        this.bannerUploading.set(false);
      },
    });
  }

  onDeleteBanner(): void {
    if (!confirm('Are you sure you want to remove your channel banner?')) return;
    
    this.bannerUploading.set(true);
    this.userService.deleteCoverImage().subscribe({
      next: (res) => {
        this.auth.updateUser(res.data);
        this.toast.success('Channel banner removed successfully!');
        this.bannerUploading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to remove channel banner');
        this.bannerUploading.set(false);
      }
    });
  }

  onSaveChannel(): void {
    this.saving.set(true);

    const tags = this.tagsString
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    this.channelService
      .updateChannel({
        channelDescription: this.description.trim(),
        channelTags: tags,
      })
      .subscribe({
        next: (res) => {
          this.auth.updateUser(res.data);
          this.toast.success('Channel settings updated successfully!');
          this.saving.set(false);
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to update channel details');
          this.saving.set(false);
        },
      });
  }
}
