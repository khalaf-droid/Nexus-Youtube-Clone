import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type AfterViewInit, signal } from '@angular/core';
import { FormBuilder, type FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { environment } from '../../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  standalone: true,
  template: `
    <div class="auth-page">
      <!-- Background decoration -->
      <div class="bg-glow bg-glow-1"></div>
      <div class="bg-glow bg-glow-2"></div>

      <div class="auth-card">
        <!-- Logo / Brand -->
        <div class="brand">
          <div class="logo-ring">
            <span class="material-symbols-rounded logo-icon">play_circle</span>
          </div>
          <h1 class="brand-name">Nexus</h1>
          <p class="brand-tagline">Sign in to continue watching</p>
        </div>

        <!-- Form -->
        <form
          novalidate
          class="auth-form"
          [formGroup]="loginForm"
          (ngSubmit)="onSubmit()"
        >
          <!-- Identifier Field -->
          <div class="field-group">
            <label
              class="field-label"
              for="identifier"
              >Email or Username</label
            >
            <div
              class="input-wrap"
              [class.error]="showError('identifier')"
            >
              <span class="input-icon material-symbols-rounded">person</span>
              <input
                id="identifier"
                type="text"
                class="field-input"
                placeholder="Enter your email or username"
                formControlName="identifier"
                autocomplete="username"
              />
            </div>
            @if (showError('identifier')) {
              <p class="field-error">
                <span class="material-symbols-rounded">error</span>
                {{ getError('identifier') }}
              </p>
            }
          </div>

          <!-- Password Field -->
          <div class="field-group">
            <label
              class="field-label"
              for="password"
              >Password</label
            >
            <div
              class="input-wrap"
              [class.error]="showError('password')"
            >
              <span class="input-icon material-symbols-rounded">lock</span>
              <input
                id="password"
                class="field-input"
                placeholder="Enter your password"
                formControlName="password"
                autocomplete="current-password"
                [type]="showPassword() ? 'text' : 'password'"
              />
              <button
                type="button"
                class="toggle-password"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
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

          <!-- Forgot Password Link -->
          <div class="forgot-row">
            <a
              routerLink="/forgot-password"
              class="link-subtle"
              >Forgot password?</a
            >
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn-primary"
            [disabled]="loginForm.invalid || loading()"
          >
            @if (loading()) {
              <span class="spinner"></span>
              <span>Signing In…</span>
            } @else {
              <span class="material-symbols-rounded">login</span>
              <span>Sign In</span>
            }
          </button>
        </form>

        <!-- Google Sign-In Button -->
        <div class="google-login-container">
          <div id="google-signin-btn"></div>
        </div>

        <!-- Divider -->
        <div class="divider">
          <span class="divider-line"></span>
          <span class="divider-text">New to Nexus?</span>
          <span class="divider-line"></span>
        </div>

        <!-- Register Link -->
        <a
          routerLink="/register"
          class="btn-outline"
        >
          <span class="material-symbols-rounded">person_add</span>
          Create Account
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
      left: -150px;
    }
    .bg-glow-2 {
      width: 400px;
      height: 400px;
      background: rgba(62, 166, 255, 0.05);
      bottom: -100px;
      right: -100px;
    }

    /* ── Card ── */
    .auth-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
      background: var(--color-surface);
      border: 1px solid var(--color-divider);
      border-radius: 20px;
      padding: 40px 36px;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    :host-context(.dark) .auth-card {
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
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
      font-size: 32px;
      color: var(--color-primary);
    }

    .brand-name {
      font-size: 26px;
      font-weight: 800;
      color: var(--color-primary);
      letter-spacing: -0.5px;
      margin: 0;
    }

    .brand-tagline {
      font-size: 13px;
      color: var(--color-on-surface-variant);
      margin: 0;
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
      padding: 13px 0;
    }
    .field-input::placeholder {
      color: var(--color-on-surface-variant);
      opacity: 0.5;
    }

    .toggle-password {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
      color: var(--color-on-surface-variant);
      opacity: 0.6;
      display: flex;
      align-items: center;
      transition:
        color 0.2s,
        opacity 0.2s;
    }
    .toggle-password:hover {
      color: var(--color-primary);
      opacity: 1;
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

    .forgot-row {
      display: flex;
      justify-content: flex-end;
    }

    .link-subtle {
      font-size: 13px;
      color: var(--color-accent);
      text-decoration: none;
      transition:
        color 0.2s,
        text-decoration 0.2s;
    }
    .link-subtle:hover {
      text-decoration: underline;
      color: var(--color-accent);
      opacity: 0.85;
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
      letter-spacing: 0.2px;
      margin-top: 4px;
    }
    .btn-primary:hover:not(:disabled) {
      background: var(--color-primary);
      opacity: 0.9;
      transform: translateY(-1px);
      box-shadow: 0 6px 24px rgba(255, 204, 0, 0.35);
    }
    .btn-primary:disabled {
      opacity: 0.65;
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
      flex-shrink: 0;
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
      background: rgba(62, 166, 255, 0.06);
      transform: translateY(-1px);
    }
    .btn-outline .material-symbols-rounded {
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
      background: var(--color-divider);
    }
    .divider-text {
      font-size: 12px;
      color: var(--color-on-surface-variant);
      opacity: 0.7;
      white-space: nowrap;
    }

    .google-login-container {
      width: 100%;
      display: flex;
      justify-content: center;
      margin-top: 8px;
    }

    #google-signin-btn {
      width: 100%;
      min-height: 40px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  ngAfterViewInit(): void {
    this.initGoogleSignIn();
  }

  private initGoogleSignIn(): void {
    if (typeof google !== 'undefined') {
      google.accounts.id.initialize({
        client_id: environment.googleClientId,
        callback: (response: any) => this.handleGoogleCredentialResponse(response),
      });
      google.accounts.id.renderButton(document.getElementById('google-signin-btn'), {
        theme: 'outline',
        size: 'large',
        width: '100%',
      });
    } else {
      setTimeout(() => this.initGoogleSignIn(), 500);
    }
  }

  private async handleGoogleCredentialResponse(response: any): Promise<void> {
    const idToken = response.credential;
    this.loading.set(true);
    try {
      await firstValueFrom(this.authService.googleLogin(idToken));
      this.toast.success('Welcome back!');
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
      await this.router.navigateByUrl(returnUrl);
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ??
        'Google Login failed. Please try again.';
      this.toast.error(msg);
    } finally {
      this.loading.set(false);
    }
  }

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly submitted = signal(false);

  readonly loginForm: FormGroup = this.fb.nonNullable.group({
    identifier: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  showError(field: string): boolean {
    const ctrl = this.loginForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.touched || this.submitted());
  }

  getError(field: string): string {
    const ctrl = this.loginForm.get(field);
    if (!ctrl?.errors) return '';
    if (ctrl.errors['required']) return 'This field is required.';
    if (ctrl.errors['minlength']) {
      const min = ctrl.errors['minlength'].requiredLength;
      return `Must be at least ${min} characters.`;
    }
    return 'Invalid value.';
  }

  async onSubmit(): Promise<void> {
    this.submitted.set(true);
    if (this.loginForm.invalid || this.loading()) return;

    this.loading.set(true);
    const { identifier, password } = this.loginForm.getRawValue();
    const isEmail = identifier.includes('@');
    const credentials = isEmail
      ? { email: identifier, password }
      : { username: identifier, password };

    try {
      await firstValueFrom(this.authService.login(credentials));
      this.toast.success('Welcome back!');
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
      await this.router.navigateByUrl(returnUrl);
    } catch (err: any) {
      const msg = err?.error?.message ?? 'Login failed. Please try again.';
      if (err?.error?.errors?.[0]?.message === 'unverified') {
        this.toast.error('Please verify your email first.');
        await this.router.navigate(['/verify-otp'], { queryParams: { email: identifier.includes('@') ? identifier : '' } });
      } else {
        this.toast.error(msg);
      }
    } finally {
      this.loading.set(false);
    }
  }
}
