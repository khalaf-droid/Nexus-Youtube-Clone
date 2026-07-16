import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface SettingsNavItem {
  label: string;
  icon: string;
  route: string;
  id: string;
}

@Component({
  selector: 'app-settings-sidebar',
  imports: [RouterLink, RouterLinkActive],
  standalone: true,
  template: `
    <aside
      id="settings-sidebar"
      class="w-56 flex-shrink-0 bg-surface border-r border-divider min-h-full"
    >
      <div class="py-6 px-3">
        <p
          class="text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-3 px-3"
        >
          Settings
        </p>
        <nav
          class="space-y-0.5"
          aria-label="Settings navigation"
        >
          @for (item of navItems; track item.id) {
            <a
              routerLinkActive="bg-surface-variant text-on-surface"
              class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-colors duration-150"
              [id]="item.id"
              [routerLink]="item.route"
            >
              <span class="material-symbols-rounded text-xl">{{ item.icon }}</span>
              <span class="text-sm font-medium">{{ item.label }}</span>
            </a>
          }
        </nav>
      </div>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsSidebarComponent {
  readonly navItems: SettingsNavItem[] = [
    {
      label: 'Profile',
      icon: 'manage_accounts',
      route: '/settings/profile',
      id: 'settings-nav-profile',
    },
    { label: 'Security', icon: 'lock', route: '/settings/security', id: 'settings-nav-security' },
    {
      label: 'Channel',
      icon: 'video_camera_back',
      route: '/settings/channel',
      id: 'settings-nav-channel',
    },
  ];
}
