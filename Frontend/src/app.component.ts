import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DrawerSidebarComponent } from './shared/components/drawer-sidebar/drawer-sidebar.component';
import { NotificationService } from './core/services/notification.service';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DrawerSidebarComponent],
  standalone: true,
  template: `
    <router-outlet />
    <app-drawer-sidebar />
  `,
})
export class AppComponent {
  constructor() {
    const authService = inject(AuthService);
    const notificationService = inject(NotificationService);
    
    // Only start polling if we are authenticated
    effect(() => {
      const user = authService.currentUser();
      if (user) {
        notificationService.startPolling();
      } else {
        notificationService.stopPolling();
      }
    });
  }
}
