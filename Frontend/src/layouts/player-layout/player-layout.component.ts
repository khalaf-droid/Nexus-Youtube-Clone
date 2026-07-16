import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ToastContainerComponent } from '../../shared/components/toast/toast.component';

@Component({
  selector: 'app-player-layout',
  imports: [RouterOutlet, AppHeaderComponent, ToastContainerComponent],
  standalone: true,
  template: `
    <app-header />
    <div class="pt-16 min-h-screen bg-background">
      <router-outlet />
    </div>
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayerLayoutComponent {}
