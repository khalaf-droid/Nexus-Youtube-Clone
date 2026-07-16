import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

import { SidebarService } from '../../../core/services/sidebar.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', icon: 'home', route: '/home' },
  { label: 'Subscriptions', icon: 'subscriptions', route: '/feed/subscriptions' },
  { label: 'History', icon: 'history', route: '/feed/history' },
  { label: 'Liked Videos', icon: 'thumb_up', route: '/feed/liked' },
  { label: 'Playlists', icon: 'playlist_play', route: '/feed/playlists' },
];

@Component({
  selector: 'app-drawer-sidebar',
  imports: [RouterLink, RouterLinkActive, NgClass],
  standalone: true,
  template: `
    @if (sidebarService.drawerOpen()) {
      <div
        class="fixed inset-0 bg-black/50 z-40"
        aria-hidden="true"
        (click)="sidebarService.closeDrawer()"
      ></div>
    }

    <aside
      class="fixed top-0 left-0 bottom-0 w-60 bg-surface border-r border-divider z-50 transition-transform duration-200 flex flex-col overflow-y-auto scrollbar-hide"
      role="navigation"
      aria-label="Drawer navigation"
      [ngClass]="sidebarService.drawerOpen() ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Drawer Header -->
      <div class="h-16 flex items-center gap-3 px-4 shrink-0 border-b border-divider">
        <button
          class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant transition-colors"
          aria-label="Close sidebar"
          (click)="sidebarService.closeDrawer()"
        >
          <span class="material-symbols-rounded text-on-surface">menu</span>
        </button>
        <a
          routerLink="/home"
          class="flex items-center gap-1.5 no-underline"
          (click)="sidebarService.closeDrawer()"
        >
          <span
            class="material-symbols-rounded text-primary text-2xl"
            style="font-variation-settings: 'FILL' 1;"
            >play_circle</span
          >
          <span class="text-lg font-bold text-on-surface">
            <span class="text-primary">N</span>exus
          </span>
        </a>
      </div>

      <nav class="flex-1 py-2 px-2 space-y-0.5">
        @for (item of navItems; track item.route) {
          <a
            routerLinkActive="bg-surface-variant"
            class="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-surface-variant transition-colors duration-150 group"
            [routerLink]="item.route"
            [routerLinkActiveOptions]="{ exact: item.route === '/home' }"
            (click)="sidebarService.closeDrawer()"
          >
            <span class="material-symbols-rounded text-xl shrink-0 text-on-surface">
              {{ item.icon }}
            </span>
            <span class="text-sm font-medium text-on-surface truncate">{{ item.label }}</span>
          </a>
        }

        <div class="border-t border-divider my-2 mx-1"></div>

        <a
          routerLink="/notifications"
          routerLinkActive="bg-surface-variant"
          class="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-surface-variant transition-colors duration-150 group"
          (click)="sidebarService.closeDrawer()"
        >
          <span class="material-symbols-rounded text-xl shrink-0 text-on-surface">notifications</span>
          <span class="text-sm font-medium text-on-surface">Notifications</span>
        </a>
      </nav>

      <div class="py-2 px-2 border-t border-divider">
        <a
          routerLink="/settings/profile"
          routerLinkActive="bg-surface-variant"
          class="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-surface-variant transition-colors group"
          (click)="sidebarService.closeDrawer()"
        >
          <span class="material-symbols-rounded text-xl text-on-surface">settings</span>
          <span class="text-sm font-medium text-on-surface">Settings</span>
        </a>
      </div>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerSidebarComponent {
  protected readonly sidebarService = inject(SidebarService);
  readonly navItems = NAV_ITEMS;

  constructor() {
    const router = inject(Router);
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.sidebarService.closeDrawer();
    });
  }
}
