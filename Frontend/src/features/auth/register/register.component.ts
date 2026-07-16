import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  type AbstractControl,
  FormBuilder,
  type FormGroup,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';

function passwordMatchValidator(ctrl: AbstractControl): ValidationErrors | null {
  const password = ctrl.get('password')?.value;
  const confirmPassword = ctrl.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { passwordMismatch: true }
    : null;
}

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  standalone: true,
  template: `
    <div class="auth-page">
      <div class="bg-glow bg-glow-1"></div>
      <div class="bg-glow bg-glow-2"></div>

      <div class="auth-card">
        <!-- Brand -->
        <div class="brand">
          <div class="logo-ring">
            <span class="material-symbols-rounded logo-icon">person_add</span>
          </div>
          <h1 class="brand-name">Create Account</h1>
          <p class="brand-tagline">Join the Nexus community today</p>
        </div>

        <form
          novalidate
          class="auth-form"
          [formGroup]="registerForm"
          (ngSubmit)="onSubmit()"
        >
          <!-- Avatar Upload -->
          <div class="avatar-upload-row">
            <div
              class="avatar-preview"
              (click)="avatarInput.click()"
            >
              @if (avatarPreview()) {
                <img
                  alt="Avatar preview"
                  class="avatar-img"
                  [src]="avatarPreview()"
                />
              } @else {
                <span class="material-symbols-rounded avatar-placeholder-icon">add_a_photo</span>
              }
              <div class="avatar-overlay">
                <span class="material-symbols-rounded">photo_camera</span>
              </div>
            </div>
            <div class="avatar-label-wrap">
              <p class="avatar-label">Profile photo <span class="optional">(optional)</span></p>
              <button
                type="button"
                class="avatar-btn"
                (click)="avatarInput.click()"
              >
                <span class="material-symbols-rounded">upload</span>
                {{ avatarPreview() ? 'Change photo' : 'Upload photo' }}
              </button>
            </div>
            <input
              #avatarInput
              type="file"
              accept="image/*"
              style="display:none"
              (change)="onAvatarChange($event)"
            />
          </div>

          <!-- Full Name -->
          <div class="field-group">
            <label
              class="field-label"
              for="fullName"
              >Full Name</label
            >
            <div
              class="input-wrap"
              [class.error]="showError('fullName')"
            >
              <span class="input-icon material-symbols-rounded">badge</span>
              <input
                id="fullName"
                type="text"
                class="field-input"
                placeholder="Your full name"
                formControlName="fullName"
                autocomplete="name"
              />
            </div>
            @if (showError('fullName')) {
              <p class="field-error">
                <span class="material-symbols-rounded">error</span>
                {{ getError('fullName') }}
              </p>
            }
          </div>

          <!-- Username -->
          <div class="field-group">
            <label
              class="field-label"
              for="username"
              >Username</label
            >
            <div
              class="input-wrap"
              [class.error]="showError('username')"
            >
              <span class="input-icon material-symbols-rounded">alternate_email</span>
              <input
                id="username"
                type="text"
                class="field-input"
                placeholder="Choose a username"
                formControlName="username"
                autocomplete="username"
              />
            </div>
            @if (showError('username')) {
              <p class="field-error">
                <span class="material-symbols-rounded">error</span>
                {{ getError('username') }}
              </p>
            }
          </div>

          <!-- Email -->
          <div class="field-group">
            <label
              class="field-label"
              for="email"
              >Email</label
            >
            <div
              class="input-wrap"
              [class.error]="showError('email')"
            >
              <span class="input-icon material-symbols-rounded">mail</span>
              <input
                id="email"
                type="email"
                class="field-input"
                placeholder="your@email.com"
                formControlName="email"
                autocomplete="email"
              />
            </div>
            @if (showError('email')) {
              <p class="field-error">
                <span class="material-symbols-rounded">error</span>
                {{ getError('email') }}
              </p>
            }
          </div>

          <!-- Password -->
          <div class="field-group">
            <label
              class="field-label"
              for="reg-password"
              >Password</label
            >
            <div
              class="input-wrap"
              [class.error]="showError('password')"
            >
              <span class="input-icon material-symbols-rounded">lock</span>
              <input
                id="reg-password"
                class="field-input"
                placeholder="Create a strong password"
                formControlName="password"
                autocomplete="new-password"
                [type]="showPassword() ? 'text' : 'password'"
              />
              <button
                type="button"
                class="toggle-password"
                (click)="showPassword.set(!showPassword())"
              >
                <span class="material-symbols-rounded">
                  {{ showPassword() ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
            @if (showError('password')) {
              <p class="field-error">
                <span class="material-symbols-rounded">error</span>
                {{ getError('password') }}
              </p>
            }
          </div>

          <!-- Confirm Password -->
          <div class="field-group">
            <label
              class="field-label"
              for="confirmPassword"
              >Confirm Password</label
            >
            <div
              class="input-wrap"
              [class.error]="showConfirmError()"
            >
              <span class="input-icon material-symbols-rounded">lock_reset</span>
              <input
                id="confirmPassword"
                class="field-input"
                placeholder="Repeat your password"
                formControlName="confirmPassword"
                autocomplete="new-password"
                [type]="showPassword() ? 'text' : 'password'"
              />
            </div>
            @if (showConfirmError()) {
              <p class="field-error">
                <span class="material-symbols-rounded">error</span>
                Passwords do not match.
              </p>
            }
          </div>

          <!-- Submit -->
          <button
            type="submit"
            class="btn-primary"
            [disabled]="registerForm.invalid || loading()"
          >
            @if (loading()) {
              <span class="spinner"></span>
              <span>Creating Account…</span>
            } @else {
              <span class="material-symbols-rounded">person_add</span>
              <span>Create Account</span>
            }
          </button>
        </form>

        <div class="divider">
          <span class="divider-line"></span>
          <span class="divider-text">Already have an account?</span>
          <span class="divider-line"></span>
        </div>

        <a
          routerLink="/login"
          class="btn-outline"
        >
          <span class="material-symbols-rounded">login</span>
          Sign In
        </a>
      </div>
    </div>
  `,
  styles: `
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-background);
      padding: 32px 24px;
      position: relative;
      overflow: hidden;
      font-family: 'Inter', system-ui, sans-serif;
    }

    .bg-glow {
      position: absolute;
      border-radius: 50%;
      filter: blur(120px);
      pointer-events: none;
      z-index: 0;
    }
    .bg-glow-1 {
      width: 500px;
      height: 500px;
      background: rgba(62, 166, 255, 0.06);
      top: -150px;
      right: -100px;
    }
    .bg-glow-2 {
      width: 400px;
      height: 400px;
      background: rgba(255, 204, 0, 0.05);
      bottom: -100px;
      left: -100px;
    }

    .auth-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 440px;
      background: var(--color-surface);
      border: 1px solid var(--color-divider);
      border-radius: 20px;
      padding: 40px 36px;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    :host-context(.dark) .auth-card {
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
    }

    .brand {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      text-align: center;
    }

    .logo-ring {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(62, 166, 255, 0.2), rgba(62, 166, 255, 0.05));
      border: 2px solid rgba(62, 166, 255, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .logo-icon {
      font-size: 28px;
      color: var(--color-accent);
    }

    .brand-name {
      font-size: 24px;
      font-weight: 800;
      color: var(--color-on-surface);
      margin: 0;
    }
    .brand-tagline {
      font-size: 13px;
      color: var(--color-on-surface-variant);
      margin: 0;
    }

    /* ── Avatar Upload ── */
    .avatar-upload-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: var(--color-surface-dim);
      border: 1.5px dashed var(--color-divider);
      border-radius: 12px;
      cursor: pointer;
      transition:
        border-color 0.2s,
        background 0.2s;
    }
    .avatar-upload-row:hover {
      border-color: rgba(255, 204, 0, 0.4);
      background: rgba(255, 204, 0, 0.03);
    }

    .avatar-preview {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      overflow: hidden;
      background: var(--color-surface-variant);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      flex-shrink: 0;
      cursor: pointer;
      border: 2px solid var(--color-divider);
    }
    .avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .avatar-placeholder-icon {
      font-size: 28px;
      color: var(--color-on-surface-variant);
      opacity: 0.5;
    }

    .avatar-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s;
      border-radius: 50%;
    }
    .avatar-overlay .material-symbols-rounded {
      font-size: 20px;
      color: #fff;
    }
    .avatar-preview:hover .avatar-overlay {
      opacity: 1;
    }

    .avatar-label-wrap {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .avatar-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-on-surface);
      margin: 0;
    }
    .optional {
      color: var(--color-on-surface-variant);
      opacity: 0.6;
      font-weight: 400;
    }

    .avatar-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 8px;
      border: 1.5px solid var(--color-primary);
      background: transparent;
      color: var(--color-primary);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
      font-family: inherit;
    }
    .avatar-btn:hover {
      background: rgba(255, 204, 0, 0.08);
    }
    .avatar-btn .material-symbols-rounded {
      font-size: 14px;
    }

    /* ── Form Fields ── */
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-on-surface);
    }

    .input-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--color-surface-dim);
      border: 1.5px solid var(--color-divider);
      border-radius: 10px;
      padding: 0 14px;
      transition:
        border-color 0.2s,
        background 0.2s;
    }
    .input-wrap:focus-within {
      border-color: var(--color-primary);
      background: rgba(255, 204, 0, 0.04);
    }
    .input-wrap.error {
      border-color: var(--color-error);
      background: rgba(255, 77, 77, 0.04);
    }

    .input-icon {
      font-size: 18px;
      color: var(--color-on-surface-variant);
      opacity: 0.5;
      flex-shrink: 0;
    }
    .input-wrap:focus-within .input-icon {
      color: var(--color-primary);
      opacity: 1;
    }

    .field-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--color-on-surface);
      font-size: 14px;
      font-family: inherit;
      padding: 12px 0;
    }
    .field-input::placeholder {
      color: var(--color-on-surface-variant);
      opacity: 0.5;
    }

    .toggle-password {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--color-on-surface-variant);
      opacity: 0.6;
      display: flex;
      align-items: center;
      padding: 4px;
      transition: color 0.2s;
    }
    .toggle-password:hover {
      color: var(--color-primary);
    }
    .toggle-password .material-symbols-rounded {
      font-size: 18px;
    }

    .field-error {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: var(--color-error);
      margin: 0;
    }
    .field-error .material-symbols-rounded {
      font-size: 14px;
    }

    /* ── Buttons ── */
    .btn-primary {
      width: 100%;
      padding: 14px;
      border-radius: 10px;
      border: none;
      background: var(--color-primary);
      color: var(--color-on-primary);
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition:
        background 0.2s,
        transform 0.15s,
        box-shadow 0.2s;
      font-family: inherit;
      margin-top: 4px;
    }
    .btn-primary:hover:not(:disabled) {
      background: var(--color-primary);
      opacity: 0.9;
      transform: translateY(-1px);
      box-shadow: 0 6px 24px rgba(255, 204, 0, 0.3);
    }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .btn-primary .material-symbols-rounded {
      font-size: 18px;
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(15, 15, 15, 0.3);
      border-top-color: var(--color-on-primary);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .btn-outline {
      width: 100%;
      padding: 12px;
      border-radius: 10px;
      border: 1.5px solid var(--color-divider);
      background: transparent;
      color: var(--color-on-surface);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition:
        border-color 0.2s,
        background 0.2s,
        transform 0.15s;
      text-decoration: none;
      font-family: inherit;
      box-sizing: border-box;
    }
    .btn-outline:hover {
      border-color: var(--color-accent);
      background: rgba(62, 166, 255, 0.05);
      transform: translateY(-1px);
    }
    .btn-outline .material-symbols-rounded {
      font-size: 18px;
    }

    .divider {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .divider-line {
      flex: 1;
      height: 1px;
      background: var(--color-divider);
    }
    .divider-text {
      font-size: 12px;
      color: var(--color-on-surface-variant);
      opacity: 0.7;
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly submitted = signal(false);
  readonly avatarPreview = signal<string | null>(null);
  private avatarFile: File | null = null;

  readonly registerForm: FormGroup = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      username: [
        '',
        [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)],
      ],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator },
  );

  showError(field: string): boolean {
    const ctrl = this.registerForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.touched || this.submitted());
  }

  showConfirmError(): boolean {
    const ctrl = this.registerForm.get('confirmPassword');
    const hasMismatch = this.registerForm.hasError('passwordMismatch');
    return !!ctrl && (ctrl.touched || this.submitted()) && hasMismatch;
  }

  getError(field: string): string {
    const ctrl = this.registerForm.get(field);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required']) return 'This field is required.';
    if (ctrl.errors['email']) return 'Enter a valid email address.';
    if (ctrl.errors['minlength']) {
      const min = ctrl.errors['minlength'].requiredLength;
      return `Must be at least ${min} characters.`;
    }
    if (ctrl.errors['pattern']) return 'Only letters, numbers, and underscores allowed.';
    return 'Invalid value.';
  }

  onAvatarChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.avatarFile = file;
    const reader = new FileReader();
    reader.onload = (e) => this.avatarPreview.set(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  async onSubmit(): Promise<void> {
    this.submitted.set(true);
    if (this.registerForm.invalid || this.loading()) return;

    this.loading.set(true);
    const { fullName, username, email, password } = this.registerForm.getRawValue();

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('username', username);
    formData.append('email', email);
    formData.append('password', password);
    if (this.avatarFile) formData.append('avatar', this.avatarFile);

    try {
      await firstValueFrom(this.authService.register(formData));
      this.toast.success('Registration successful! Check your email for the verification code.');
      await this.router.navigate(['/verify-otp'], { queryParams: { email } });
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ?? 'Registration failed.';
      this.toast.error(msg);
    } finally {
      this.loading.set(false);
    }
  }
}
