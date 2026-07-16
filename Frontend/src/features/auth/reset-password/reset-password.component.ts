import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import {
  type AbstractControl,
  FormBuilder,
  type FormGroup,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
  selector: 'app-reset-password',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  standalone: true,
  template: `
    <div class="auth-page">
      <div class="bg-glow bg-glow-1"></div>
      <div class="bg-glow bg-glow-2"></div>

      <div class="auth-card">
        @if (!token()) {
          <!-- ── Invalid / Missing Token ── -->
          <div class="error-state">
            <div class="error-ring">
              <span class="material-symbols-rounded error-icon">link_off</span>
            </div>
            <h1 class="state-title">Invalid Reset Link</h1>
            <p class="state-desc">
              This password reset link is invalid or has expired. Please request a new one.
            </p>
            <a
              routerLink="/forgot-password"
              class="btn-primary-link"
            >
              <span class="material-symbols-rounded">send</span>
              Request New Link
            </a>
          </div>
        } @else if (success()) {
          <!-- ── Success State ── -->
          <div class="success-state">
            <div class="success-ring">
              <span class="material-symbols-rounded success-icon">check_circle</span>
            </div>
            <h1 class="state-title">Password Reset!</h1>
            <p class="state-desc">
              Your password has been changed successfully. You can now sign in with your new
              password.
            </p>
            <a
              routerLink="/login"
              class="btn-primary-link"
            >
              <span class="material-symbols-rounded">login</span>
              Sign In Now
            </a>
          </div>
        } @else {
          <!-- ── Form State ── -->
          <div class="brand">
            <div class="logo-ring">
              <span class="material-symbols-rounded logo-icon">key</span>
            </div>
            <h1 class="brand-name">Set New Password</h1>
            <p class="brand-tagline">Create a strong password for your Nexus account</p>
          </div>

          <!-- Strength Meter -->
          @if (resetForm.get('password')?.value) {
            <div class="strength-meter">
              <div class="strength-bars">
                @for (bar of [1, 2, 3, 4]; track bar) {
                  <div
                    class="strength-bar"
                    [class.active]="passwordStrength() >= bar"
                    [style.background]="strengthColor()"
                  ></div>
                }
              </div>
              <span
                class="strength-label"
                [style.color]="strengthColor()"
              >
                {{ strengthLabel() }}
              </span>
            </div>
          }

          <form
            novalidate
            class="auth-form"
            [formGroup]="resetForm"
            (ngSubmit)="onSubmit()"
          >
            <!-- New Password -->
            <div class="field-group">
              <label
                class="field-label"
                for="new-password"
                >New Password</label
              >
              <div
                class="input-wrap"
                [class.error]="showError('password')"
              >
                <span class="input-icon material-symbols-rounded">lock</span>
                <input
                  id="new-password"
                  class="field-input"
                  placeholder="At least 8 characters"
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
                for="rp-confirm"
                >Confirm New Password</label
              >
              <div
                class="input-wrap"
                [class.error]="showConfirmError()"
              >
                <span class="input-icon material-symbols-rounded">lock_reset</span>
                <input
                  id="rp-confirm"
                  class="field-input"
                  placeholder="Repeat your new password"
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

            <!-- Requirements -->
            <div class="requirements">
              <p class="req-title">Password must contain:</p>
              <div class="req-list">
                @for (req of requirements; track req.label) {
                  <span
                    class="req-item"
                    [class.met]="req.check(resetForm.get('password')?.value ?? '')"
                  >
                    <span class="material-symbols-rounded req-icon">
                      {{
                        req.check(resetForm.get('password')?.value ?? '')
                          ? 'check_circle'
                          : 'radio_button_unchecked'
                      }}
                    </span>
                    {{ req.label }}
                  </span>
                }
              </div>
            </div>

            <!-- Submit -->
            <button
              type="submit"
              class="btn-primary"
              [disabled]="resetForm.invalid || loading()"
            >
              @if (loading()) {
                <span class="spinner"></span>
                <span>Resetting…</span>
              } @else {
                <span class="material-symbols-rounded">lock_open</span>
                <span>Reset Password</span>
              }
            </button>
          </form>
        }
      </div>
    </div>
  `,
  styles: `
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f0f0f;
      padding: 24px;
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
      background: rgba(255, 204, 0, 0.06);
      top: -150px;
      right: -100px;
    }
    .bg-glow-2 {
      width: 400px;
      height: 400px;
      background: rgba(62, 166, 255, 0.05);
      bottom: -100px;
      left: -100px;
    }

    .auth-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
      background: #1a1a1a;
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 20px;
      padding: 40px 36px;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* ── Brand ── */
    .brand {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      text-align: center;
    }

    .logo-ring {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(255, 204, 0, 0.2), rgba(255, 204, 0, 0.05));
      border: 2px solid rgba(255, 204, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .logo-icon {
      font-size: 30px;
      color: #ffcc00;
    }

    .brand-name {
      font-size: 24px;
      font-weight: 700;
      color: #fff;
      margin: 0;
    }
    .brand-tagline {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.45);
      margin: 0;
      max-width: 280px;
      text-align: center;
    }

    /* ── Strength Meter ── */
    .strength-meter {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .strength-bars {
      display: flex;
      gap: 4px;
      flex: 1;
    }
    .strength-bar {
      flex: 1;
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.08);
      transition: background 0.3s;
    }
    .strength-bar.active {
      /* color set via style binding */
    }
    .strength-label {
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      transition: color 0.3s;
    }

    /* ── Form Fields ── */
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .field-label {
      font-size: 13px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.7);
    }

    .input-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.04);
      border: 1.5px solid rgba(255, 255, 255, 0.1);
      border-radius: 10px;
      padding: 0 14px;
      transition:
        border-color 0.2s,
        background 0.2s;
    }
    .input-wrap:focus-within {
      border-color: #ffcc00;
      background: rgba(255, 204, 0, 0.04);
    }
    .input-wrap.error {
      border-color: #ff4d4d;
      background: rgba(255, 77, 77, 0.04);
    }

    .input-icon {
      font-size: 18px;
      color: rgba(255, 255, 255, 0.3);
      flex-shrink: 0;
    }
    .input-wrap:focus-within .input-icon {
      color: #ffcc00;
    }

    .field-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: #fff;
      font-size: 14px;
      font-family: inherit;
      padding: 13px 0;
    }
    .field-input::placeholder {
      color: rgba(255, 255, 255, 0.28);
    }

    .toggle-password {
      background: none;
      border: none;
      cursor: pointer;
      color: rgba(255, 255, 255, 0.35);
      display: flex;
      align-items: center;
      padding: 4px;
      transition: color 0.2s;
    }
    .toggle-password:hover {
      color: #ffcc00;
    }
    .toggle-password .material-symbols-rounded {
      font-size: 18px;
    }

    .field-error {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: #ff6b6b;
      margin: 0;
    }
    .field-error .material-symbols-rounded {
      font-size: 14px;
    }

    /* ── Requirements ── */
    .requirements {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 10px;
      padding: 14px 16px;
    }
    .req-title {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.45);
      margin: 0 0 10px;
    }
    .req-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .req-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.4);
      transition: color 0.2s;
    }
    .req-item.met {
      color: #3eff96;
    }
    .req-icon {
      font-size: 15px;
    }

    /* ── Buttons ── */
    .btn-primary {
      width: 100%;
      padding: 14px;
      border-radius: 10px;
      border: none;
      background: #ffcc00;
      color: #0f0f0f;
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
    }
    .btn-primary:hover:not(:disabled) {
      background: #ffd93d;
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

    .btn-primary-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 14px;
      border-radius: 10px;
      background: #ffcc00;
      color: #0f0f0f;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      transition:
        background 0.2s,
        transform 0.15s;
      box-sizing: border-box;
    }
    .btn-primary-link:hover {
      background: #ffd93d;
      transform: translateY(-1px);
    }
    .btn-primary-link .material-symbols-rounded {
      font-size: 18px;
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(15, 15, 15, 0.3);
      border-top-color: #0f0f0f;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    /* ── States ── */
    .success-state,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      text-align: center;
      padding: 8px 0;
    }

    .success-ring {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: rgba(62, 255, 150, 0.1);
      border: 2px solid rgba(62, 255, 150, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .success-icon {
      font-size: 38px;
      color: #3eff96;
    }

    .error-ring {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: rgba(255, 77, 77, 0.1);
      border: 2px solid rgba(255, 77, 77, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .error-icon {
      font-size: 38px;
      color: #ff6b6b;
    }

    @keyframes popIn {
      from {
        transform: scale(0.5);
        opacity: 0;
      }
      to {
        transform: scale(1);
        opacity: 1;
      }
    }

    .state-title {
      font-size: 22px;
      font-weight: 700;
      color: #fff;
      margin: 0;
    }
    .state-desc {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.55);
      line-height: 1.6;
      margin: 0;
      max-width: 300px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly success = signal(false);
  readonly submitted = signal(false);
  readonly showPassword = signal(false);
  readonly token = signal<string | null>(null);

  readonly passwordStrength = signal(0);

  readonly requirements = [
    { label: 'At least 8 characters', check: (v: string) => v.length >= 8 },
    { label: 'Uppercase letter', check: (v: string) => /[A-Z]/.test(v) },
    { label: 'Lowercase letter', check: (v: string) => /[a-z]/.test(v) },
    { label: 'Number or symbol', check: (v: string) => /[\d!@#$%^&*]/.test(v) },
  ];

  readonly resetForm: FormGroup = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordMatchValidator },
  );

  ngOnInit(): void {
    const tokenParam = this.route.snapshot.queryParamMap.get('token');
    this.token.set(tokenParam);

    this.resetForm.get('password')?.valueChanges.subscribe((value: string) => {
      const met = this.requirements.filter((r) => r.check(value)).length;
      this.passwordStrength.set(met);
    });
  }

  strengthColor(): string {
    const s = this.passwordStrength();
    if (s <= 1) return '#ff4d4d';
    if (s === 2) return '#ff9800';
    if (s === 3) return '#FFCC00';
    return '#3EFF96';
  }

  strengthLabel(): string {
    const s = this.passwordStrength();
    if (s <= 1) return 'Weak';
    if (s === 2) return 'Fair';
    if (s === 3) return 'Good';
    return 'Strong';
  }

  showError(field: string): boolean {
    const ctrl = this.resetForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.touched || this.submitted());
  }

  showConfirmError(): boolean {
    const ctrl = this.resetForm.get('confirmPassword');
    const hasMismatch = this.resetForm.hasError('passwordMismatch');
    return !!ctrl && (ctrl.touched || this.submitted()) && hasMismatch;
  }

  getError(field: string): string {
    const ctrl = this.resetForm.get(field);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required']) return 'This field is required.';
    if (ctrl.errors['minlength']) return 'Must be at least 8 characters.';
    return 'Invalid value.';
  }

  async onSubmit(): Promise<void> {
    this.submitted.set(true);
    const tok = this.token();
    if (this.resetForm.invalid || this.loading() || !tok) return;

    this.loading.set(true);
    const { password } = this.resetForm.getRawValue();

    try {
      await firstValueFrom(this.authService.resetPassword(tok, { password }));
      this.success.set(true);
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ?? 'Password reset failed.';
      this.toast.error(msg);
    } finally {
      this.loading.set(false);
    }
  }
}
