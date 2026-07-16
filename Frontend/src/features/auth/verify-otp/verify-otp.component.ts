import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, OnInit, QueryList, signal, ViewChildren, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { interval } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-verify-otp',
  imports: [CommonModule],
  standalone: true,
  template: `
    <div class="auth-page">
      <div class="bg-glow bg-glow-1"></div>
      <div class="bg-glow bg-glow-2"></div>

      <div class="auth-card" [class.shake-animation]="isShaking()">
        <!-- Brand / Header -->
        <div class="brand">
          <div class="logo-ring" [class.success]="successState()">
            <span class="material-symbols-rounded logo-icon">
              {{ successState() ? 'check_circle' : 'mark_email_read' }}
            </span>
          </div>
          <h1 class="brand-name">{{ successState() ? 'Verified!' : 'Verify Email' }}</h1>
          <p class="brand-tagline">
            @if (successState()) {
              Redirecting you to login...
            } @else {
              We sent a 6-digit code to <strong class="text-on-surface">{{ pendingEmail() }}</strong>
            }
          </p>
        </div>

        @if (!successState()) {
          <div class="auth-form">
            <!-- OTP Boxes -->
            <div class="field-group">
              <div class="flex justify-between items-center w-full mb-1">
                <label class="field-label">Verification Code</label>
                <span class="expiration-text" [class.text-error]="expiresInSec() < 60">
                  Expires in {{ formatTime(expiresInSec()) }}
                </span>
              </div>
              
              <div class="otp-inputs-container">
                @for (digit of otpDigits(); track $index) {
                  <input
                    #otpInput
                    type="text"
                    inputmode="numeric"
                    maxlength="1"
                    class="otp-box"
                    [class.error]="hasError()"
                    [value]="digit"
                    [attr.aria-label]="'Digit ' + ($index + 1) + ' of 6'"
                    (input)="onInput($event, $index)"
                    (keydown)="onKeyDown($event, $index)"
                    (paste)="onPaste($event)"
                    autocomplete="one-time-code"
                  />
                }
              </div>

              @if (hasError()) {
                <p class="field-error justify-center mt-2" role="alert">
                  <span class="material-symbols-rounded">error</span>
                  {{ verificationError() || 'Please enter a valid 6-digit code.' }}
                </p>
              }
            </div>

            <!-- Submit -->
            <button
              type="button"
              class="btn-primary"
              (click)="onSubmit()"
              [disabled]="!isFormValid() || loading() || successState()"
              [attr.aria-busy]="loading()"
            >
              @if (loading()) {
                <span class="spinner"></span>
                <span>Verifying…</span>
              } @else {
                <span class="material-symbols-rounded">shield_lock</span>
                <span>Verify Account</span>
              }
            </button>
          </div>

          <div class="resend-container">
            <p class="resend-text">Didn't receive the code?</p>
            @if (resendInSec() > 0) {
              <p class="countdown-text">Resend available in {{ resendInSec() }}s</p>
            } @else {
              <button 
                type="button" 
                class="link-subtle" 
                (click)="resendOTP()"
                [disabled]="resending()"
                aria-label="Resend verification code"
              >
                {{ resending() ? 'Sending...' : 'Resend Code' }}
              </button>
            }
          </div>
        } @else {
          <!-- Success State Display -->
          <div class="success-container">
            <div class="success-animation">
              <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
              </svg>
            </div>
            <p class="success-message">Email Verified Successfully</p>
          </div>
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
      background: rgba(62, 166, 255, 0.08);
      top: -150px;
      right: -100px;
    }
    .bg-glow-2 {
      width: 400px;
      height: 400px;
      background: rgba(255, 204, 0, 0.06);
      bottom: -100px;
      left: -100px;
    }

    .auth-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 460px;
      background: var(--color-surface);
      border: 1px solid var(--color-divider);
      border-radius: 24px;
      padding: 48px 40px;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      gap: 28px;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    :host-context(.dark) .auth-card {
      background: rgba(30, 30, 30, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
    }

    .brand {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      text-align: center;
    }

    .logo-ring {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(62, 166, 255, 0.2), rgba(62, 166, 255, 0.05));
      border: 2px solid rgba(62, 166, 255, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .logo-ring.success {
      background: linear-gradient(135deg, rgba(46, 204, 113, 0.2), rgba(46, 204, 113, 0.05));
      border-color: rgba(46, 204, 113, 0.4);
      transform: scale(1.1);
    }
    .logo-icon {
      font-size: 32px;
      color: var(--color-accent);
      transition: color 0.4s ease;
    }
    .logo-ring.success .logo-icon {
      color: var(--color-success);
    }

    .brand-name {
      font-size: 26px;
      font-weight: 800;
      color: var(--color-on-surface);
      margin: 0;
      letter-spacing: -0.5px;
    }
    .brand-tagline {
      font-size: 15px;
      color: var(--color-on-surface-variant);
      margin: 0;
      line-height: 1.5;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .field-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--color-on-surface);
    }

    .expiration-text {
      font-size: 12px;
      font-weight: 500;
      color: var(--color-on-surface-variant);
      transition: color 0.3s;
    }

    .otp-inputs-container {
      display: flex;
      justify-content: space-between;
      gap: 10px;
    }

    .otp-box {
      width: 52px;
      height: 64px;
      border-radius: 12px;
      border: 1.5px solid var(--color-divider);
      background: var(--color-surface-dim);
      color: var(--color-on-surface);
      font-size: 28px;
      font-weight: 700;
      text-align: center;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      outline: none;
      caret-color: var(--color-primary);
    }

    @media (max-width: 480px) {
      .otp-box {
        width: 44px;
        height: 56px;
        font-size: 24px;
        border-radius: 10px;
      }
      .otp-inputs-container {
        gap: 6px;
      }
      .auth-card {
        padding: 36px 24px;
      }
    }

    .otp-box:focus {
      border-color: var(--color-primary);
      background: rgba(255, 204, 0, 0.06);
      box-shadow: 0 0 0 4px rgba(255, 204, 0, 0.15);
      transform: translateY(-2px);
    }

    .otp-box.error {
      border-color: var(--color-error);
      background: rgba(255, 77, 77, 0.06);
      color: var(--color-error);
    }
    .otp-box.error:focus {
      box-shadow: 0 0 0 4px rgba(255, 77, 77, 0.15);
    }

    .field-error {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;
      color: var(--color-error);
      margin: 0;
    }
    .field-error .material-symbols-rounded {
      font-size: 18px;
    }

    .btn-primary {
      width: 100%;
      padding: 16px;
      border-radius: 12px;
      border: none;
      background: var(--color-primary);
      color: var(--color-on-primary);
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      font-family: inherit;
      letter-spacing: 0.5px;
    }
    .btn-primary:hover:not(:disabled) {
      opacity: 0.95;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(255, 204, 0, 0.35);
    }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }
    .btn-primary .material-symbols-rounded {
      font-size: 20px;
    }

    .spinner {
      width: 20px;
      height: 20px;
      border: 2.5px solid rgba(15, 15, 15, 0.3);
      border-top-color: var(--color-on-primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .resend-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      padding-top: 24px;
      border-top: 1px solid var(--color-divider);
    }
    .resend-text {
      font-size: 14px;
      color: var(--color-on-surface-variant);
      margin: 0;
    }
    .countdown-text {
      font-size: 14px;
      font-weight: 600;
      color: var(--color-on-surface);
      margin: 0;
      padding: 6px 12px;
      background: var(--color-surface-dim);
      border-radius: 20px;
    }

    .link-subtle {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 14px;
      font-weight: 700;
      color: var(--color-accent);
      text-decoration: none;
      transition: all 0.2s;
      padding: 6px 12px;
      border-radius: 8px;
      font-family: inherit;
    }
    .link-subtle:hover:not(:disabled) {
      background: rgba(62, 166, 255, 0.1);
    }
    .link-subtle:active:not(:disabled) {
      transform: scale(0.96);
    }
    .link-subtle:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Animations */
    .shake-animation {
      animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
    }
    @keyframes shake {
      10%, 90% { transform: translate3d(-2px, 0, 0); }
      20%, 80% { transform: translate3d(4px, 0, 0); }
      30%, 50%, 70% { transform: translate3d(-8px, 0, 0); }
      40%, 60% { transform: translate3d(8px, 0, 0); }
    }

    .success-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 0;
      animation: fadeIn 0.5s ease-out forwards;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .success-message {
      font-size: 18px;
      font-weight: 700;
      color: var(--color-success);
      margin-top: 16px;
    }

    .success-animation {
      width: 80px;
      height: 80px;
    }
    .checkmark {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: block;
      stroke-width: 3;
      stroke: var(--color-success);
      stroke-miterlimit: 10;
      box-shadow: inset 0px 0px 0px var(--color-success);
      animation: fill .4s ease-in-out .4s forwards, scale .3s ease-in-out .9s both;
    }
    .checkmark-circle {
      stroke-dasharray: 166;
      stroke-dashoffset: 166;
      stroke-width: 3;
      stroke-miterlimit: 10;
      stroke: var(--color-success);
      fill: none;
      animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }
    .checkmark-check {
      transform-origin: 50% 50%;
      stroke-dasharray: 48;
      stroke-dashoffset: 48;
      animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.6s forwards;
    }
    @keyframes stroke {
      100% { stroke-dashoffset: 0; }
    }
    @keyframes scale {
      0%, 100% { transform: none; }
      50% { transform: scale3d(1.1, 1.1, 1); }
    }
    @keyframes fill {
      100% { box-shadow: inset 0px 0px 0px 30px transparent; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyOtpComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  // Signal State
  readonly pendingEmail = signal('');
  readonly loading = signal(false);
  readonly resending = signal(false);
  
  readonly otpDigits = signal<string[]>(['', '', '', '', '', '']);
  readonly isFormValid = computed(() => {
    const digits = this.otpDigits();
    return digits.length === 6 && digits.every(d => /^[0-9]$/.test(d));
  });

  // Timestamps for accurate multi-session sync
  readonly expiresAt = signal<number>(0);
  readonly resendAvailableAt = signal<number>(0);
  
  // Computed Countdowns
  readonly expiresInSec = signal<number>(0);
  readonly resendInSec = signal<number>(0);

  readonly successState = signal(false);
  readonly isShaking = signal(false);
  readonly verificationError = signal('');

  ngOnInit() {
    let email = this.route.snapshot.queryParams['email'];
    if (email) {
      sessionStorage.setItem('pendingVerificationEmail', email);
    } else {
      email = sessionStorage.getItem('pendingVerificationEmail') || '';
    }

    if (!email) {
      this.toast.error('No email provided. Redirecting to register...');
      this.router.navigate(['/register']);
      return;
    }

    this.pendingEmail.set(email);
    this.initializeTimestamps();
    this.startTimestampTracker();
  }

  private initializeTimestamps() {
    // Check if we have ongoing timers preserved in session storage
    const storedExpire = sessionStorage.getItem('otpExpiresAt');
    const storedResend = sessionStorage.getItem('otpResendAt');
    const now = Date.now();

    if (storedExpire && parseInt(storedExpire, 10) > now) {
      this.expiresAt.set(parseInt(storedExpire, 10));
    } else {
      // Default: 10 minutes from now
      const newExpire = now + 10 * 60 * 1000;
      this.expiresAt.set(newExpire);
      sessionStorage.setItem('otpExpiresAt', newExpire.toString());
    }

    if (storedResend && parseInt(storedResend, 10) > now) {
      this.resendAvailableAt.set(parseInt(storedResend, 10));
    } else {
      // Default: 60 seconds from now
      const newResend = now + 60 * 1000;
      this.resendAvailableAt.set(newResend);
      sessionStorage.setItem('otpResendAt', newResend.toString());
    }
  }

  private startTimestampTracker() {
    // Tick every second to update local countdown signals based on absolute timestamps
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const now = Date.now();
        const expireDiff = Math.max(0, Math.floor((this.expiresAt() - now) / 1000));
        const resendDiff = Math.max(0, Math.floor((this.resendAvailableAt() - now) / 1000));

        this.expiresInSec.set(expireDiff);
        this.resendInSec.set(resendDiff);
      });
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  triggerShakeAnimation() {
    this.isShaking.set(true);
    setTimeout(() => {
      this.isShaking.set(false);
    }, 600);
  }

  private updateDigit(index: number, value: string) {
    this.otpDigits.update(digits => {
      const newDigits = [...digits];
      newDigits[index] = value;
      return newDigits;
    });
  }

  onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    this.verificationError.set(''); // Clear error on new input

    if (value && /^[0-9]$/.test(value)) {
      this.updateDigit(index, value);
      
      if (index < 5) {
        const nextInput = this.otpInputs.toArray()[index + 1].nativeElement;
        nextInput.focus();
      } else if (this.isFormValid()) {
        this.onSubmit();
      }
    } else {
      input.value = '';
      this.updateDigit(index, '');
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    
    if (event.key === 'Backspace') {
      if (!input.value && index > 0) {
        // Move back and clear previous
        const prevInput = this.otpInputs.toArray()[index - 1].nativeElement;
        prevInput.focus();
        this.updateDigit(index - 1, '');
        prevInput.value = '';
      } else {
        // Just clear current
        this.updateDigit(index, '');
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      const prevInput = this.otpInputs.toArray()[index - 1].nativeElement;
      prevInput.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      const nextInput = this.otpInputs.toArray()[index + 1].nativeElement;
      nextInput.focus();
    } else if (event.key === 'Enter' && this.isFormValid()) {
      this.onSubmit();
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text/plain');
    if (!pastedData) return;

    this.verificationError.set('');
    const digitsArray = pastedData.replace(/\\D/g, '').split('').slice(0, 6);
    
    // Update model and view
    this.otpDigits.update(current => {
      const newDigits = [...current];
      digitsArray.forEach((digit, i) => {
        newDigits[i] = digit;
      });
      return newDigits;
    });

    if (digitsArray.length > 0) {
      const focusIndex = Math.min(digitsArray.length, 5);
      this.otpInputs.toArray()[focusIndex].nativeElement.focus();
      
      if (this.isFormValid()) {
        this.onSubmit();
      }
    }
  }

  hasError(): boolean {
    return !!this.verificationError();
  }

  onSubmit(): void {
    if (!this.isFormValid() || this.loading() || this.successState()) return;

    this.loading.set(true);
    this.verificationError.set('');
    
    const otpValue = this.otpDigits().join('');

    this.authService.verifyEmail(this.pendingEmail(), otpValue)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.successState.set(true);
          sessionStorage.removeItem('pendingVerificationEmail');
          sessionStorage.removeItem('otpExpiresAt');
          sessionStorage.removeItem('otpResendAt');
          
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Verification failed. Please try again.';
          this.verificationError.set(msg);
          this.triggerShakeAnimation();
          
          // Clear inputs visually and semantically
          this.otpDigits.set(['', '', '', '', '', '']);
          const firstInput = this.otpInputs.toArray()[0].nativeElement;
          firstInput.focus();
          this.loading.set(false);
        }
      });
  }

  resendOTP(): void {
    if (this.resending() || this.resendInSec() > 0) return;
    
    this.resending.set(true);
    this.verificationError.set('');

    this.authService.resendVerificationEmail(this.pendingEmail())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.success('Verification code resent! Check your inbox.');
          this.otpDigits.set(['', '', '', '', '', '']);
          
          // Reset timestamps in sessionStorage and memory
          const now = Date.now();
          const newExpire = now + 10 * 60 * 1000;
          const newResend = now + 60 * 1000;
          
          sessionStorage.setItem('otpExpiresAt', newExpire.toString());
          sessionStorage.setItem('otpResendAt', newResend.toString());
          
          this.expiresAt.set(newExpire);
          this.resendAvailableAt.set(newResend);
          
          const firstInput = this.otpInputs.toArray()[0].nativeElement;
          firstInput.focus();
          this.resending.set(false);
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Failed to resend code. Please try again later.';
          this.verificationError.set(msg);
          this.toast.error(msg);
          this.resending.set(false);
        }
      });
  }
}
