import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { NotificationBadgeService } from '../../../core/services/notification-badge.service';

@Component({
  selector: 'app-notification-badge',
  imports: [RouterLink],
  template: `
    <a
      routerLink="/notifications"
      class="relative p-2 hover:bg-surface-container-high rounded-full transition-colors flex items-center justify-center"
      aria-label="Notifications"
    >
      <span class="material-symbols-rounded text-on-surface">notifications</span>
      @if (badge.unreadCount() > 0) {
        <span
          class="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-primary text-on-primary text-xs font-bold rounded-full flex items-center justify-center"
        >
          {{ badge.unreadCount() > 99 ? '99+' : badge.unreadCount() }}
        </span>
      }
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationBadgeComponent {
  readonly badge = inject(NotificationBadgeService);
}
