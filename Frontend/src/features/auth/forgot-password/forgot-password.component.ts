import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, type FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  standalone: true,
  template: `
    <div class="auth-page">
      <div class="bg-glow bg-glow-1"></div>
      <div class="bg-glow bg-glow-2"></div>

      <div class="auth-card">
        @if (success()) {
          <!-- ── Success State ── -->
          <div class="success-state">
            <div class="success-ring">
              <span class="material-symbols-rounded success-icon">mark_email_read</span>
            </div>
            <h1 class="success-title">Check your inbox</h1>
            <p class="success-desc">
              We've sent a password reset link to
              <strong class="email-highlight">{{ submittedEmail() }}</strong
              >. Check your email and follow the instructions.
            </p>
            <p class="spam-note">
              <span class="material-symbols-rounded">info</span>
              Didn't receive it? Check your spam folder or try again.
            </p>
            <button
              class="btn-ghost"
              (click)="success.set(false)"
            >
              <span class="material-symbols-rounded">arrow_back</span>
              Try another email
            </button>
            <a
              routerLink="/login"
              class="btn-outline"
            >
              <span class="material-symbols-rounded">login</span>
              Back to Sign In
            </a>
          </div>
        } @else {
          <!-- ── Form State ── -->
          <div class="brand">
            <div class="logo-ring">
              <span class="material-symbols-rounded logo-icon">lock_reset</span>
            </div>
            <h1 class="brand-name">Forgot Password?</h1>
            <p class="brand-tagline">Enter your email and we'll send you a reset link</p>
          </div>

          <form
            novalidate
            class="auth-form"
            [formGroup]="forgotForm"
            (ngSubmit)="onSubmit()"
          >
            <div class="field-group">
              <label
                class="field-label"
                for="fp-email"
                >Email Address</label
              >
              <div
                class="input-wrap"
                [class.error]="showError('email')"
              >
                <span class="input-icon material-symbols-rounded">mail</span>
                <input
                  id="fp-email"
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

            <button
              type="submit"
              class="btn-primary"
              [disabled]="forgotForm.invalid || loading()"
            >
              @if (loading()) {
                <span class="spinner"></span>
                <span>Sending…</span>
              } @else {
                <span class="material-symbols-rounded">send</span>
                <span>Send Reset Link</span>
              }
            </button>
          </form>

          <div class="divider">
            <span class="divider-line"></span>
            <span class="divider-text">Remember it?</span>
            <span class="divider-line"></span>
          </div>

          <a
            routerLink="/login"
            class="btn-outline"
          >
            <span class="material-symbols-rounded">login</span>
            Back to Sign In
          </a>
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
      left: -100px;
    }
    .bg-glow-2 {
      width: 400px;
      height: 400px;
      background: rgba(62, 166, 255, 0.05);
      bottom: -100px;
      right: -100px;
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
    }

    /* ── Form ── */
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

    .btn-outline {
      width: 100%;
      padding: 12px;
      border-radius: 10px;
      border: 1.5px solid rgba(255, 255, 255, 0.12);
      background: transparent;
      color: rgba(255, 255, 255, 0.8);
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
      border-color: #3ea6ff;
      background: rgba(62, 166, 255, 0.05);
      transform: translateY(-1px);
    }
    .btn-outline .material-symbols-rounded {
      font-size: 18px;
    }

    .btn-ghost {
      width: 100%;
      padding: 12px;
      border-radius: 10px;
      border: 1.5px solid rgba(255, 255, 255, 0.08);
      background: transparent;
      color: rgba(255, 255, 255, 0.55);
      font-size: 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition:
        color 0.2s,
        border-color 0.2s;
      font-family: inherit;
    }
    .btn-ghost:hover {
      color: #fff;
      border-color: rgba(255, 255, 255, 0.2);
    }
    .btn-ghost .material-symbols-rounded {
      font-size: 18px;
    }

    /* ── Divider ── */
    .divider {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .divider-line {
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.08);
    }
    .divider-text {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.35);
      white-space: nowrap;
    }

    /* ── Success State ── */
    .success-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
      text-align: center;
      padding: 8px 0;
    }

    .success-ring {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(62, 255, 150, 0.15), rgba(62, 255, 150, 0.05));
      border: 2px solid rgba(62, 255, 150, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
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

    .success-icon {
      font-size: 38px;
      color: #3eff96;
    }

    .success-title {
      font-size: 22px;
      font-weight: 700;
      color: #fff;
      margin: 0;
    }

    .success-desc {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.6);
      line-height: 1.6;
      margin: 0;
      max-width: 300px;
    }

    .email-highlight {
      color: #ffcc00;
      font-weight: 600;
    }

    .spam-note {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.35);
      margin: 0;
      background: rgba(255, 255, 255, 0.04);
      padding: 10px 14px;
      border-radius: 8px;
      width: 100%;
      box-sizing: border-box;
    }
    .spam-note .material-symbols-rounded {
      font-size: 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly success = signal(false);
  readonly submitted = signal(false);
  readonly submittedEmail = signal('');

  readonly forgotForm: FormGroup = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  showError(field: string): boolean {
    const ctrl = this.forgotForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.touched || this.submitted());
  }

  getError(field: string): string {
    const ctrl = this.forgotForm.get(field);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required']) return 'Email is required.';
    if (ctrl.errors['email']) return 'Enter a valid email address.';
    return 'Invalid value.';
  }

  async onSubmit(): Promise<void> {
    this.submitted.set(true);
    if (this.forgotForm.invalid || this.loading()) return;

    this.loading.set(true);
    const { email } = this.forgotForm.getRawValue();

    try {
      await firstValueFrom(this.authService.requestPasswordReset({ email }));
      this.submittedEmail.set(email);
      this.success.set(true);
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ?? 'Could not send reset email.';
      this.toast.error(msg);
    } finally {
      this.loading.set(false);
    }
  }
}
