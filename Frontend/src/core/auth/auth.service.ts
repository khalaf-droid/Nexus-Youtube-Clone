import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { type Observable, of, throwError } from 'rxjs';
import { catchError, map, finalize } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import {
  type ForgotPasswordRequest,
  type LoginRequest,
  type ResetPasswordRequest,
} from '../models/auth.model';
import { type LoginResponse, type User } from '../models/user.model';

import { AuthStateService } from './auth.state';

const LOGGED_IN_KEY = 'nexus_logged_in';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly authState = inject(AuthStateService);

  private readonly isRestoringSignal = signal<boolean>(
    localStorage.getItem(LOGGED_IN_KEY) === 'true',
  );
  readonly isRestoring = this.isRestoringSignal.asReadonly();

  // Expose signals from AuthStateService directly
  readonly currentUser = this.authState.user;
  readonly isAuthenticated = this.authState.isAuthenticated;
  readonly loading = this.authState.loading;
  readonly error = this.authState.error;

  constructor() {
    this.restoreSession();
    this.setupStorageListener();
  }

  private setupStorageListener(): void {
    window.addEventListener('storage', (event) => {
      if (event.key === LOGGED_IN_KEY && !event.newValue) {
        this.clearSession();
        void this.router.navigate(['/login']);
      }
    });
  }

  getToken(): string | null {
    return this.authState.accessToken();
  }

  /**
   * Restores session on app bootstrap if nexus_logged_in exists.
   */
  private restoreSession(): void {
    const isLoggedIn = localStorage.getItem(LOGGED_IN_KEY) === 'true';

    if (isLoggedIn) {
      this.authState.setLoading(true);
      this.refreshAccessToken().subscribe({
        next: () => {
          this.loadCurrentUser().subscribe({
            next: () => {
              this.isRestoringSignal.set(false);
            },
            error: () => {
              this.clearSession();
              this.isRestoringSignal.set(false);
            },
          });
        },
        error: () => {
          this.clearSession();
          this.isRestoringSignal.set(false);
        },
      });
    } else {
      this.isRestoringSignal.set(false);
    }
  }

  /**
   * Load current user profile from backend
   */
  loadCurrentUser(): Observable<User | null> {
    return this.http.get<ApiResponse<User>>(`${environment.apiBaseUrl}/users/current-user`).pipe(
      map((res) => {
        const token = this.getToken();
        if (token) {
          this.authState.setSession(res.data, token);
        }
        return res.data;
      }),
      catchError(() => {
        this.clearSession();
        return of(null);
      }),
    );
  }

  /**
   * Log in user
   */
  login(credentials: LoginRequest): Observable<User> {
    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.http
      .post<ApiResponse<LoginResponse>>(`${environment.apiBaseUrl}/users/login`, credentials)
      .pipe(
        map((res) => {
          const { accessToken, user } = res.data;
          this.setSession(accessToken, user);
          return user;
        }),
      );
  }

  /**
   * Log in user with Google ID token
   */
  googleLogin(idToken: string): Observable<User> {
    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.http
      .post<ApiResponse<LoginResponse>>(`${environment.apiBaseUrl}/users/google-login`, { idToken })
      .pipe(
        map((res) => {
          const { accessToken, user } = res.data;
          this.setSession(accessToken, user);
          return user;
        }),
      );
  }

  /**
   * Register user
   */
  register(formData: FormData): Observable<User> {
    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.http
      .post<ApiResponse<User>>(`${environment.apiBaseUrl}/users/register`, formData)
      .pipe(
        map((res) => {
          this.authState.setLoading(false);
          return res.data;
        }),
      );
  }

  /**
   * Verify Email OTP
   */
  verifyEmail(email: string, otp: string): Observable<void> {
    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.http
      .post<ApiResponse<object>>(`${environment.apiBaseUrl}/users/verify-email`, { email, otp })
      .pipe(
        map(() => {
          this.authState.setLoading(false);
        }),
      );
  }

  /**
   * Resend Verification Email
   */
  resendVerificationEmail(email: string): Observable<void> {
    this.authState.setLoading(true);
    this.authState.setError(null);

    return this.http
      .post<ApiResponse<object>>(`${environment.apiBaseUrl}/users/resend-verification-email`, { email })
      .pipe(
        map(() => {
          this.authState.setLoading(false);
        }),
      );
  }

  /**
   * Log out user
   */
  logout(): Observable<void> {
    this.authState.setLoading(true);

    return this.http.post<ApiResponse<object>>(`${environment.apiBaseUrl}/users/logout`, {}).pipe(
      catchError(() => of(undefined)),
      finalize(() => {
        this.clearSession();
        void this.router.navigate(['/login']);
      }),
      map(() => void 0),
    );
  }

  /**
   * Refresh token
   */
  refreshAccessToken(): Observable<string> {
    return this.http
      .post<ApiResponse<{ accessToken: string }>>(
        `${environment.apiBaseUrl}/users/refresh-token`,
        {},
      )
      .pipe(
        map((res) => {
          const { accessToken } = res.data;
          this.authState.setAccessToken(accessToken);
          return accessToken;
        }),
        catchError((err) => {
          this.clearSession();
          return throwError(() => err);
        }),
      );
  }

  /**
   * Request password reset link (forgot password)
   */
  requestPasswordReset(req: ForgotPasswordRequest): Observable<void> {
    this.authState.setLoading(true);
    return this.http
      .post<ApiResponse<object>>(`${environment.apiBaseUrl}/users/request-reset-password`, req)
      .pipe(
        map(() => {
          this.authState.setLoading(false);
        }),
      );
  }

  /**
   * Reset user password
   */
  resetPassword(token: string, req: ResetPasswordRequest): Observable<void> {
    this.authState.setLoading(true);
    return this.http
      .post<ApiResponse<object>>(`${environment.apiBaseUrl}/users/reset-password/${token}`, req)
      .pipe(
        map(() => {
          this.authState.setLoading(false);
        }),
      );
  }

  /**
   * Synchronize / Update current user record in active session
   */
  updateCurrentUser(user: User): void {
    this.authState.updateUser(user);
  }

  updateUser(user: User): void {
    this.updateCurrentUser(user);
  }

  private setSession(accessToken: string, user: User): void {
    localStorage.setItem(LOGGED_IN_KEY, 'true');
    this.authState.setSession(user, accessToken);
  }

  private clearSession(): void {
    localStorage.removeItem(LOGGED_IN_KEY);
    this.authState.clearSession();
  }
}
