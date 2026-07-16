import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface StudioNavItem {
  label: string;
  icon: string;
  route: string;
  id: string;
}

@Component({
  selector: 'app-studio-sidebar',
  imports: [RouterLink, RouterLinkActive],
  standalone: true,
  template: `
    <aside
      id="studio-sidebar"
      class="w-56 flex-shrink-0 bg-surface border-r border-divider min-h-full"
    >
      <div class="py-6 px-3">
        <!-- Studio Branding -->
        <div class="px-3 mb-5 flex items-center gap-2">
          <span
            class="material-symbols-rounded text-2xl text-primary"
            style="font-variation-settings:'FILL' 1"
            >video_camera_back</span
          >
          <span class="text-base font-bold text-on-surface tracking-tight">Studio</span>
        </div>

        <nav
          class="space-y-0.5"
          aria-label="Studio navigation"
        >
          @for (item of navItems; track item.id) {
            <a
              #rla="routerLinkActive"
              routerLinkActive="bg-surface-variant text-on-surface"
              class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-colors duration-150"
              [id]="item.id"
              [routerLink]="item.route"
            >
              <span
                class="material-symbols-rounded text-xl"
                [style.font-variation-settings]="getFontVariationSettings(rla.isActive)"
                >{{ item.icon }}</span
              >
              <span class="text-sm font-medium">{{ item.label }}</span>
            </a>
          }
        </nav>
      </div>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioSidebarComponent {
  getFontVariationSettings(isActive: boolean): string {
    return isActive ? "'FILL' 1" : "'FILL' 0";
  }

  readonly navItems: StudioNavItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/studio/dashboard',
      id: 'studio-nav-dashboard',
    },
    { label: 'Content', icon: 'video_library', route: '/studio/content', id: 'studio-nav-content' },
    { label: 'Upload', icon: 'upload', route: '/studio/upload', id: 'studio-nav-upload' },
    {
      label: 'Analytics',
      icon: 'bar_chart',
      route: '/studio/analytics',
      id: 'studio-nav-analytics',
    },
    {
      label: 'Playlists',
      icon: 'playlist_play',
      route: '/studio/playlists',
      id: 'studio-nav-playlists',
    },
    {
      label: 'Subscribers',
      icon: 'group',
      route: '/studio/subscribers',
      id: 'studio-nav-subscribers',
    },
  ];
}
