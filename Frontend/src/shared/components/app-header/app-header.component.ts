import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { NotificationBadgeService } from '../../../core/services/notification-badge.service';
import { SidebarService } from '../../../core/services/sidebar.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, FormsModule],
  standalone: true,
  template: `
    <header
      class="h-16 bg-surface border-b border-divider flex items-center justify-between px-4 relative"
    >
      @if (mobileSearchActive()) {
        <!-- Full-width mobile search overlay -->
        <div class="absolute inset-0 z-10 bg-surface flex items-center px-2 md:hidden">
          <button
            class="w-10 h-10 shrink-0 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors mr-2"
            aria-label="Go back"
            (click)="toggleMobileSearch()"
          >
            <span class="material-symbols-rounded text-on-surface">arrow_back</span>
          </button>
          <form
            class="flex-1 flex"
            (ngSubmit)="onSearch()"
          >
            <input
              type="search"
              name="searchQuery"
              placeholder="Search videos..."
              class="flex-1 h-10 px-4 bg-background border border-divider rounded-l-full text-sm text-on-surface outline-none focus:border-accent"
              [(ngModel)]="searchQuery"
            />
            <button
              type="submit"
              class="h-10 px-4 bg-surface-variant border border-divider border-l-0 rounded-r-full flex items-center justify-center"
              aria-label="Search"
            >
              <span class="material-symbols-rounded text-on-surface-variant">search</span>
            </button>
          </form>
        </div>
      }

      <!-- Left: Hamburger + Logo -->
      <div
        class="flex items-center gap-3 shrink-0"
        [class.invisible]="mobileSearchActive()"
      >
        <button
          class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
          aria-label="Toggle sidebar"
          (click)="toggleSidebar()"
        >
          <span class="material-symbols-rounded text-on-surface">menu</span>
        </button>
        <a
          routerLink="/home"
          class="flex items-center gap-1.5 no-underline"
          aria-label="Nexus home"
        >
          <span
            class="material-symbols-rounded text-primary text-2xl"
            style="font-variation-settings: 'FILL' 1;"
            >play_circle</span
          >
          <span class="text-lg font-bold text-on-surface hidden sm:block">
            <span class="text-primary">N</span>exus
          </span>
        </a>
      </div>

      <!-- Center: Search (Desktop) -->
      <div class="hidden md:flex flex-1 max-w-2xl mx-4 gap-4 items-center justify-center">
        <form
          class="flex w-full max-w-xl"
          role="search"
          (ngSubmit)="onSearch()"
        >
          <input
            type="search"
            name="searchQuery"
            placeholder="Search"
            class="flex-1 h-10 px-4 bg-background border border-divider rounded-l-full text-sm text-on-surface placeholder:text-on-surface-variant outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            aria-label="Search"
            [(ngModel)]="searchQuery"
          />
          <button
            type="submit"
            class="h-10 px-5 bg-surface-variant border border-divider border-l-0 rounded-r-full flex items-center justify-center hover:bg-divider transition-colors"
            aria-label="Search button"
            title="Search"
          >
            <span class="material-symbols-rounded text-on-surface-variant font-light text-[22px]"
              >search</span
            >
          </button>
        </form>
        <button
          class="w-10 h-10 rounded-full bg-surface-variant hover:bg-divider transition-colors flex items-center justify-center shrink-0"
          aria-label="Search with your voice"
          title="Search with your voice"
        >
          <span class="material-symbols-rounded text-on-surface font-light text-[22px]">mic</span>
        </button>
      </div>

      <!-- Mobile Search Toggle -->
      <div
        class="flex md:hidden flex-1 justify-end gap-2"
        [class.invisible]="mobileSearchActive()"
      >
        <button
          type="button"
          class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
          aria-label="Search"
          (click)="toggleMobileSearch()"
        >
          <span class="material-symbols-rounded text-on-surface">search</span>
        </button>
        <button
          class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
          aria-label="Search with your voice"
        >
          <span class="material-symbols-rounded text-on-surface">mic</span>
        </button>
      </div>

      <!-- Right: Actions -->
      <div class="flex items-center gap-1 shrink-0">
        <!-- Theme Toggle -->
        <button
          class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
          [attr.aria-label]="isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
          (click)="toggleTheme()"
        >
          <span class="material-symbols-rounded text-on-surface">
            {{ isDark() ? 'light_mode' : 'dark_mode' }}
          </span>
        </button>

        @if (isAuthenticated()) {
          <!-- Upload / Create -->
          <a
            routerLink="/studio/upload"
            class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
            aria-label="Create a video"
            title="Create"
          >
            <span class="material-symbols-rounded text-on-surface text-2xl font-light"
              >video_call</span
            >
          </a>

          <!-- Notifications -->
          <a
            routerLink="/notifications"
            class="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
            aria-label="Notifications"
            title="Notifications"
          >
            <span class="material-symbols-rounded text-on-surface text-2xl font-light"
              >notifications</span
            >
            @if (unreadCount() > 0) {
              <span
                class="absolute top-1 right-1 min-w-[18px] h-[18px] bg-primary text-on-primary text-[10px] font-bold rounded-full flex items-center justify-center px-1"
              >
                {{ unreadCount() > 99 ? '99+' : unreadCount() }}
              </span>
            }
          </a>

          <!-- User Avatar Menu -->
          <div
            #avatarMenu
            class="relative"
          >
            <button
              class="w-9 h-9 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-primary transition-all"
              aria-label="User menu"
              [attr.aria-expanded]="showUserMenu()"
              (click)="toggleUserMenu()"
            >
              @if (authService.currentUser()?.avatar?.url) {
                <img
                  class="w-full h-full object-cover"
                  [src]="authService.currentUser()!.avatar!.url"
                  [alt]="authService.currentUser()!.username"
                />
              } @else {
                <div
                  class="w-full h-full bg-primary flex items-center justify-center text-on-primary font-semibold text-sm"
                >
                  {{ userInitial() }}
                </div>
              }
            </button>

            @if (showUserMenu()) {
              <!-- Backdrop -->
              <div
                class="fixed inset-0 z-10"
                (click)="showUserMenu.set(false)"
              ></div>
              <!-- Dropdown -->
              <div
                class="absolute right-0 top-11 z-20 w-56 bg-surface border border-divider rounded-global shadow-overlay animate-fade-in"
              >
                <div class="px-4 py-3 border-b border-divider">
                  <p class="text-sm font-semibold text-on-surface truncate">
                    {{ currentUser()?.fullName }}
                  </p>
                  <p class="text-xs text-on-surface-variant truncate">{{ currentUser()?.email }}</p>
                </div>
                <nav class="py-1">
                  <a
                    routerLink="/c/{{ currentUser()?.username }}"
                    class="flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant transition-colors"
                    (click)="showUserMenu.set(false)"
                  >
                    <span class="material-symbols-rounded text-base">person</span>
                    Your channel
                  </a>
                  <a
                    routerLink="/studio/dashboard"
                    class="flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant transition-colors"
                    (click)="showUserMenu.set(false)"
                  >
                    <span class="material-symbols-rounded text-base">video_camera_back</span>
                    Studio
                  </a>
                  <a
                    routerLink="/settings/profile"
                    class="flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant transition-colors"
                    (click)="showUserMenu.set(false)"
                  >
                    <span class="material-symbols-rounded text-base">settings</span>
                    Settings
                  </a>
                  
                  @if (currentUser()?.isAdmin) {
                    <a
                      routerLink="/admin"
                      class="flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant transition-colors text-primary"
                      (click)="showUserMenu.set(false)"
                    >
                      <span class="material-symbols-rounded text-base">admin_panel_settings</span>
                      Control Panel
                    </a>
                  }
                  <div class="border-t border-divider my-1"></div>
                  <button
                    class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant transition-colors"
                    (click)="logout()"
                  >
                    <span class="material-symbols-rounded text-base">logout</span>
                    Sign out
                  </button>
                </nav>
              </div>
            }
          </div>
        } @else {
          <!-- Sign In button -->
          <a
            routerLink="/login"
            class="flex items-center gap-2 px-4 py-2 border border-accent text-accent text-sm font-medium rounded-full hover:bg-accent/10 transition-colors"
          >
            <span class="material-symbols-rounded text-base">person</span>
            Sign in
          </a>
        }
      </div>
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed top-0 left-0 right-0 z-fixed',
  },
})
export class AppHeaderComponent {
  private readonly router = inject(Router);
  protected readonly authService = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly sidebarService = inject(SidebarService);
  private readonly notificationBadgeService = inject(NotificationBadgeService);

  readonly currentUser = this.authService.currentUser;
  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly isDark = this.themeService.isDark;
  readonly unreadCount = this.notificationBadgeService.unreadCount;

  readonly searchQuery = signal('');
  readonly showUserMenu = signal(false);
  readonly mobileSearchActive = signal(false);

  readonly userInitial = () => {
    const name = this.currentUser()?.fullName || this.currentUser()?.username || '?';
    return name.charAt(0).toUpperCase();
  };

  toggleSidebar(): void {
    const isMainLayout = !this.router.url.includes('/watch') && !this.router.url.includes('/studio') && !this.router.url.includes('/settings');
    const isMobile = window.innerWidth < 768;

    if (!isMainLayout || isMobile) {
      this.sidebarService.toggleDrawer();
    } else {
      this.sidebarService.toggle();
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleUserMenu(): void {
    this.showUserMenu.update((v) => !v);
  }

  onSearch(): void {
    const query = this.searchQuery().trim();
    if (query) {
      this.router.navigate(['/search'], { queryParams: { query } });
      this.mobileSearchActive.set(false);
    }
  }

  toggleMobileSearch(): void {
    this.mobileSearchActive.update((v) => !v);
  }

  logout(): void {
    this.showUserMenu.set(false);
    this.authService.logout().subscribe();
  }
}
