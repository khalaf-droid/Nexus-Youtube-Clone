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
import { ToastService } from '../../../core/services/toast.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-profile-settings',
  imports: [CommonModule, FormsModule],
  standalone: true,
  template: `
    <div class="profile-settings space-y-6">
      <div>
        <h1 class="text-xl font-bold text-on-surface">Profile Settings</h1>
        <p class="text-sm text-on-surface-variant mt-1">
          Manage your public profile, avatar image, and cover image.
        </p>
      </div>

      <!-- Avatar upload -->
      <div class="bg-surface border border-divider rounded-global p-6 space-y-4">
        <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider">Avatar Picture</h2>
        <div class="flex flex-col sm:flex-row items-center gap-6">
          <div
            class="w-20 h-20 rounded-full overflow-hidden shrink-0 bg-surface-variant border border-divider"
          >
            <img
              alt="Avatar preview"
              class="w-full h-full object-cover"
              [src]="avatarUrl()"
            />
          </div>
          <div class="flex-1 space-y-3 w-full">
            <p class="text-xs text-on-surface-variant">
              We support JPG or PNG files up to 2MB. Square dimensions are best.
            </p>
            <div class="flex items-center gap-2">
              <label
                for="avatar-upload"
                class="px-4 py-2 border border-divider text-xs font-semibold rounded-lg bg-surface hover:bg-surface-variant cursor-pointer text-on-surface flex items-center gap-1.5"
              >
                <span class="material-symbols-rounded text-base">upload</span>
                Upload Avatar
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                class="hidden"
                (change)="onAvatarSelected($event)"
              />
              @if (currentUser()?.avatar?.url) {
                <button
                  type="button"
                  class="px-4 py-2 border border-error/50 text-xs font-semibold rounded-lg bg-error/10 hover:bg-error/20 text-error flex items-center gap-1.5 transition-colors"
                  (click)="onDeleteAvatar()"
                >
                  <span class="material-symbols-rounded text-base">delete</span>
                  Remove
                </button>
              }
              @if (avatarUploading()) {
                <span class="text-xs text-on-surface-variant animate-pulse">Uploading...</span>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Cover Image upload -->
      <div class="bg-surface border border-divider rounded-global p-6 space-y-4">
        <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider">Cover Image</h2>
        <div class="flex flex-col space-y-4">
          <div
            class="w-full h-32 rounded-lg overflow-hidden shrink-0 bg-surface-variant border border-divider"
          >
            @if (coverImageUrl()) {
              <img
                alt="Cover Image preview"
                class="w-full h-full object-cover"
                [src]="coverImageUrl()"
              />
            }
          </div>
          <div class="flex-1 space-y-3 w-full">
            <p class="text-xs text-on-surface-variant">
              We support JPG or PNG files up to 5MB. Wide dimensions (e.g. 16:9) are best.
            </p>
            <div class="flex items-center gap-2">
              <label
                for="cover-upload"
                class="px-4 py-2 border border-divider text-xs font-semibold rounded-lg bg-surface hover:bg-surface-variant cursor-pointer text-on-surface flex items-center gap-1.5"
              >
                <span class="material-symbols-rounded text-base">upload</span>
                Upload Cover Image
              </label>
              <input
                id="cover-upload"
                type="file"
                accept="image/*"
                class="hidden"
                (change)="onCoverSelected($event)"
              />
              @if (currentUser()?.coverImage?.url) {
                <button
                  type="button"
                  class="px-4 py-2 border border-error/50 text-xs font-semibold rounded-lg bg-error/10 hover:bg-error/20 text-error flex items-center gap-1.5 transition-colors"
                  (click)="onDeleteCover()"
                >
                  <span class="material-symbols-rounded text-base">delete</span>
                  Remove
                </button>
              }
              @if (coverUploading()) {
                <span class="text-xs text-on-surface-variant animate-pulse">Uploading...</span>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- User account details -->
      <div class="bg-surface border border-divider rounded-global p-6">
        <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider mb-4">
          Account Information
        </h2>

        <form
          class="space-y-4"
          (ngSubmit)="onSaveAccount()"
        >
          <div>
            <label
              for="full-name"
              class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
              >Full Name</label
            >
            <input
              id="full-name"
              type="text"
              name="fullName"
              class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
              required
              [(ngModel)]="fullName"
            />
          </div>

          <div>
            <label
              for="email-address"
              class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
              >Email Address</label
            >
            <input
              id="email-address"
              type="email"
              name="email"
              class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
              required
              [(ngModel)]="email"
            />
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              class="btn-primary px-6 py-2.5 text-sm font-semibold"
              [disabled]="savingAccount() || !fullName.trim() || !email.trim()"
            >
              {{ savingAccount() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileSettingsComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly currentUser = this.auth.currentUser;

  fullName = '';
  email = '';

  readonly avatarUrl = computed(() => {
    return (
      this.currentUser()?.avatar?.url || `https://i.pravatar.cc/80?u=${this.currentUser()?._id}`
    );
  });

  readonly coverImageUrl = computed(() => {
    return this.currentUser()?.coverImage?.url || '';
  });

  readonly avatarUploading = signal(false);
  readonly coverUploading = signal(false);
  readonly savingAccount = signal(false);

  ngOnInit(): void {
    const user = this.currentUser();
    if (user) {
      this.fullName = user.fullName;
      this.email = user.email;
    }
  }

  onAvatarSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      this.toast.error('File size exceeds 2MB limit');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    this.avatarUploading.set(true);
    this.userService.updateAvatar(formData).subscribe({
      next: (res) => {
        this.auth.updateUser(res.data);
        this.toast.success('Avatar picture updated successfully!');
        this.avatarUploading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to upload avatar image');
        this.avatarUploading.set(false);
      },
    });
  }

  onCoverSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.toast.error('File size exceeds 5MB limit');
      return;
    }

    const formData = new FormData();
    formData.append('coverImage', file);

    this.coverUploading.set(true);
    this.userService.updateCoverImage(formData).subscribe({
      next: (res) => {
        this.auth.updateUser(res.data);
        this.toast.success('Cover image updated successfully!');
        this.coverUploading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to upload cover image');
        this.coverUploading.set(false);
      },
    });
  }

  onDeleteAvatar(): void {
    if (!confirm('Are you sure you want to remove your avatar?')) return;
    
    this.avatarUploading.set(true);
    this.userService.deleteAvatar().subscribe({
      next: (res) => {
        this.auth.updateUser(res.data);
        this.toast.success('Avatar removed successfully!');
        this.avatarUploading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to remove avatar');
        this.avatarUploading.set(false);
      }
    });
  }

  onDeleteCover(): void {
    if (!confirm('Are you sure you want to remove your cover image?')) return;
    
    this.coverUploading.set(true);
    this.userService.deleteCoverImage().subscribe({
      next: (res) => {
        this.auth.updateUser(res.data);
        this.toast.success('Cover image removed successfully!');
        this.coverUploading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to remove cover image');
        this.coverUploading.set(false);
      }
    });
  }

  onSaveAccount(): void {
    if (!this.fullName.trim() || !this.email.trim()) return;

    this.savingAccount.set(true);
    this.userService
      .updateAccount({
        fullName: this.fullName.trim(),
        email: this.email.trim(),
      })
      .subscribe({
        next: (res) => {
          this.auth.updateUser(res.data);
          this.toast.success('Account profile updated successfully!');
          this.savingAccount.set(false);
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to update account details');
          this.savingAccount.set(false);
        },
      });
  }
}
