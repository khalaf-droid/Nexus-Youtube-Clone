import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { ToastContainerComponent } from '../../shared/components/toast/toast.component';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink, ToastContainerComponent],
  standalone: true,
  template: `
    <div class="min-h-screen bg-background flex flex-col">
      <!-- Logo -->
      <div class="flex justify-center pt-12 pb-8">
        <a
          routerLink="/login"
          class="flex items-center gap-2 no-underline"
          aria-label="Nexus"
        >
          <span
            class="material-symbols-rounded text-primary text-4xl"
            style="font-variation-settings: 'FILL' 1;"
            >play_circle</span
          >
          <span class="text-2xl font-bold text-on-surface">
            <span class="text-primary">N</span>exus
          </span>
        </a>
      </div>

      <!-- Auth Card Container -->
      <div class="flex-1 flex items-start justify-center px-4 pb-12">
        <div
          class="w-full max-w-md bg-surface border border-divider rounded-global shadow-overlay p-8 animate-fade-in"
        >
          <router-outlet />
        </div>
      </div>
    </div>

    <!-- Toast -->
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayoutComponent {}
