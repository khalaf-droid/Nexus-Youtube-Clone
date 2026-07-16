import { computed, Injectable, signal } from '@angular/core';

import { type User } from '../models/user.model';

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  accessToken: string | null;
  refreshToken: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly state = signal<AuthState>({
    user: null,
    loading: false,
    error: null,
    accessToken: null,
    refreshToken: null,
  });

  // Selectors
  readonly user = computed(() => this.state().user);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly accessToken = computed(() => this.state().accessToken);
  readonly refreshToken = computed(() => this.state().refreshToken);
  readonly isAuthenticated = computed(() => !!this.state().accessToken);

  // User details computed signals
  readonly isAdmin = computed(() => this.state().user?.isAdmin ?? false);
  readonly isVerified = computed(() => this.state().user?.isVerified ?? false);

  // Role and permissions checking
  readonly role = computed(() => (this.state().user?.isAdmin ? 'admin' : 'user'));
  readonly permissions = computed(() => {
    const list: string[] = [];
    if (this.state().user) {
      list.push('read:videos', 'write:comments', 'write:likes', 'manage:playlists');
      if (this.state().user?.isAdmin) {
        list.push('admin:all', 'manage:users', 'delete:any_video');
      }
    }
    return list;
  });

  hasPermission(permission: string): boolean {
    return this.permissions().includes(permission);
  }

  hasRole(role: string): boolean {
    return this.role() === role;
  }

  // Mutators
  setLoading(isLoading: boolean): void {
    this.state.update((s) => ({ ...s, loading: isLoading }));
  }

  setError(errMsg: string | null): void {
    this.state.update((s) => ({ ...s, error: errMsg }));
  }

  setSession(user: User, access: string, refresh: string | null = null): void {
    this.state.set({
      user,
      loading: false,
      error: null,
      accessToken: access,
      refreshToken: refresh,
    });
  }

  setAccessToken(access: string): void {
    this.state.update((s) => ({ ...s, accessToken: access }));
  }

  updateUser(user: User): void {
    this.state.update((s) => ({ ...s, user }));
  }

  clearSession(): void {
    this.state.set({
      user: null,
      loading: false,
      error: null,
      accessToken: null,
      refreshToken: null,
    });
  }
}
