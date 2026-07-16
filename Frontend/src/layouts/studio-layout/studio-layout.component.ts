import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ToastContainerComponent } from '../../shared/components/toast/toast.component';

interface StudioNavItem {
  label: string;
  icon: string;
  route: string;
}

const STUDIO_NAV: StudioNavItem[] = [
  { label: 'Dashboard', icon: 'dashboard', route: '/studio/dashboard' },
  { label: 'Content', icon: 'video_library', route: '/studio/content' },
  { label: 'Upload Video', icon: 'upload', route: '/studio/upload' },
  { label: 'Analytics', icon: 'bar_chart', route: '/studio/analytics' },
  { label: 'Playlists', icon: 'playlist_play', route: '/studio/playlists' },
  { label: 'Subscribers', icon: 'people', route: '/studio/subscribers' },
];

@Component({
  selector: 'app-studio-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AppHeaderComponent,
    ToastContainerComponent,
  ],
  standalone: true,
  template: `
    <app-header />
    <div class="flex pt-16 min-h-screen bg-background">
      <!-- Studio Sidebar -->
      <aside
        class="w-56 shrink-0 hidden md:block border-r border-divider bg-surface fixed top-16 bottom-0 overflow-y-auto"
      >
        <div class="p-4 border-b border-divider">
          <div class="flex items-center gap-2">
            <span
              class="material-symbols-rounded text-primary"
              style="font-variation-settings:'FILL' 1;"
              >video_camera_back</span
            >
            <span class="text-sm font-semibold text-on-surface">Studio</span>
          </div>
        </div>
        <nav class="p-3 space-y-0.5">
          @for (item of navItems; track item.route) {
            <a
              routerLinkActive="bg-surface-variant text-on-surface"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-on-surface hover:bg-surface-variant transition-colors"
              [routerLink]="item.route"
            >
              <span class="material-symbols-rounded text-base">{{ item.icon }}</span>
              {{ item.label }}
            </a>
          }
        </nav>
      </aside>

      <!-- Studio Content -->
      <main class="flex-1 md:ml-56 p-6 overflow-y-auto">
        <router-outlet />
      </main>
    </div>
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioLayoutComponent {
  readonly navItems = STUDIO_NAV;
}
