import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ToastService } from '../../../core/services/toast.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-security-settings',
  imports: [CommonModule, FormsModule],
  standalone: true,
  template: `
    <div class="security-settings space-y-6">
      <div>
        <h1 class="text-xl font-bold text-on-surface">Security Settings</h1>
        <p class="text-sm text-on-surface-variant mt-1">
          Manage your account login credentials and password.
        </p>
      </div>

      <!-- Change password card -->
      <div class="bg-surface border border-divider rounded-global p-6">
        <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider mb-4">
          Change Password
        </h2>

        <form
          class="space-y-4"
          (ngSubmit)="onChangePassword()"
        >
          <div>
            <label
              for="old-password"
              class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
              >Current Password</label
            >
            <input
              id="old-password"
              type="password"
              name="oldPassword"
              placeholder="Enter current password"
              class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
              required
              [(ngModel)]="oldPassword"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                for="new-password"
                class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
                >New Password</label
              >
              <input
                id="new-password"
                type="password"
                name="newPassword"
                placeholder="Enter new password"
                class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
                required
                [(ngModel)]="newPassword"
              />
            </div>
            <div>
              <label
                for="confirm-new-password"
                class="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5"
                >Confirm New Password</label
              >
              <input
                id="confirm-new-password"
                type="password"
                name="confirmPassword"
                placeholder="Confirm new password"
                class="w-full h-10 px-3 bg-background border border-divider rounded-lg text-sm text-on-surface outline-none focus:border-accent"
                required
                [(ngModel)]="confirmPassword"
              />
            </div>
          </div>

          <div class="flex justify-end pt-2">
            <button
              type="submit"
              class="btn-primary px-6 py-2.5 text-sm font-semibold"
              [disabled]="
                submitting() || !oldPassword || !newPassword || newPassword !== confirmPassword
              "
            >
              {{ submitting() ? 'Updating...' : 'Update Password' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SecuritySettingsComponent {
  private readonly userService = inject(UserService);
  private readonly toast = inject(ToastService);

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  readonly submitting = signal(false);

  onChangePassword(): void {
    if (this.newPassword !== this.confirmPassword) {
      this.toast.error('New passwords do not match');
      return;
    }

    if (this.newPassword.length < 6) {
      this.toast.error('Password must be at least 6 characters long');
      return;
    }

    this.submitting.set(true);
    this.userService
      .changePassword({
        oldPassword: this.oldPassword,
        newPassword: this.newPassword,
      })
      .subscribe({
        next: () => {
          this.toast.success('Password updated successfully!');
          this.oldPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
          this.submitting.set(false);
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to update password');
          this.submitting.set(false);
        },
      });
  }
}
