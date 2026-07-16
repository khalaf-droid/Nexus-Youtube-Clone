import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ToastContainerComponent } from '../../shared/components/toast/toast.component';

interface SettingsNavItem {
  label: string;
  icon: string;
  route: string;
}

const SETTINGS_NAV: SettingsNavItem[] = [
  { label: 'Profile', icon: 'person', route: '/settings/profile' },
  { label: 'Security', icon: 'lock', route: '/settings/security' },
  { label: 'Channel', icon: 'video_camera_back', route: '/settings/channel' },
];

@Component({
  selector: 'app-settings-layout',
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
      <!-- Settings Nav -->
      <aside
        class="w-56 shrink-0 hidden md:block border-r border-divider bg-surface fixed top-16 bottom-0 overflow-y-auto"
      >
        <nav class="p-3 space-y-0.5">
          <h3
            class="px-3 py-2 text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
          >
            Settings
          </h3>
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

      <!-- Content -->
      <main class="flex-1 md:ml-56 p-6">
        <div class="max-w-2xl mx-auto">
          <router-outlet />
        </div>
      </main>
    </div>
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsLayoutComponent {
  readonly navItems = SETTINGS_NAV;
}
