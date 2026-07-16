import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  type OnDestroy,
  type OnInit,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { SidebarService } from '../../../core/services/sidebar.service';

interface NavItem {
  label: string;
  icon: string;
  activeIcon: string;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', icon: 'home', activeIcon: 'home', route: '/home' },
  {
    label: 'Subscriptions',
    icon: 'subscriptions',
    activeIcon: 'subscriptions',
    route: '/feed/subscriptions',
  },
  { label: 'History', icon: 'history', activeIcon: 'history', route: '/feed/history' },
  { label: 'Liked Videos', icon: 'thumb_up', activeIcon: 'thumb_up', route: '/feed/liked' },
  {
    label: 'Playlists',
    icon: 'playlist_play',
    activeIcon: 'playlist_play',
    route: '/feed/playlists',
  },
];

@Component({
  selector: 'app-main-sidebar',
  imports: [RouterLink, RouterLinkActive, NgClass],
  standalone: true,
  template: `
    <!-- Mobile Backdrop -->
    @if (sidebarService.mobileOpen()) {
      <div
        class="fixed inset-0 bg-black/50 z-30 md:hidden"
        aria-hidden="true"
        (click)="sidebarService.closeMobile()"
      ></div>
    }

    <!-- Sidebar -->
    <aside
      class="fixed top-16 left-0 bottom-0 bg-surface border-r border-divider z-30 transition-transform duration-200 flex flex-col overflow-y-auto scrollbar-hide"
      role="navigation"
      aria-label="Main navigation"
      [ngClass]="{
        'w-60': !sidebarService.collapsed(),
        'w-16': sidebarService.collapsed(),
        '-translate-x-full md:translate-x-0': !sidebarService.mobileOpen() && isMobile(),
        'translate-x-0': sidebarService.mobileOpen() || !isMobile(),
      }"
    >
      <nav class="flex-1 py-2 px-2 space-y-0.5">
        @for (item of navItems; track item.route) {
          <a
            routerLinkActive="bg-surface-variant"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-variant transition-colors duration-150 group"
            [routerLink]="item.route"
            [routerLinkActiveOptions]="{ exact: item.route === '/home' }"
            [title]="sidebarService.collapsed() ? item.label : ''"
            (click)="onNavClick()"
          >
            <span
              class="material-symbols-rounded text-xl shrink-0 text-on-surface group-hover:text-on-surface"
            >
              {{ item.icon }}
            </span>
            @if (!sidebarService.collapsed()) {
              <span class="text-sm font-medium text-on-surface truncate">{{ item.label }}</span>
            }
          </a>
        }

        <!-- Divider -->
        @if (!sidebarService.collapsed()) {
          <div class="border-t border-divider my-2 mx-1"></div>

          <!-- Extra links -->
          <a
            routerLink="/notifications"
            routerLinkActive="bg-surface-variant"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-variant transition-colors duration-150 group"
            (click)="onNavClick()"
          >
            <span class="material-symbols-rounded text-xl shrink-0 text-on-surface"
              >notifications</span
            >
            <span class="text-sm font-medium text-on-surface">Notifications</span>
          </a>
        }
      </nav>

      <!-- Bottom: Settings -->
      @if (!sidebarService.collapsed()) {
        <div class="py-2 px-2 border-t border-divider">
          <a
            routerLink="/settings/profile"
            routerLinkActive="bg-surface-variant"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-variant transition-colors group"
            (click)="onNavClick()"
          >
            <span class="material-symbols-rounded text-xl text-on-surface">settings</span>
            <span class="text-sm font-medium text-on-surface">Settings</span>
          </a>
        </div>
      }
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainSidebarComponent implements OnInit, OnDestroy {
  protected readonly sidebarService = inject(SidebarService);
  protected readonly authService = inject(AuthService);

  readonly navItems = NAV_ITEMS;
  readonly isMobile = signal(window.innerWidth < 768);

  private readonly resizeListener = () => {
    this.isMobile.set(window.innerWidth < 768);
  };

  constructor() {
    const router = inject(Router);
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      if (this.isMobile()) {
        this.sidebarService.closeMobile();
      }
    });
  }

  ngOnInit(): void {
    window.addEventListener('resize', this.resizeListener);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeListener);
  }

  onNavClick(): void {
    if (this.isMobile()) {
      this.sidebarService.closeMobile();
    }
  }
}
