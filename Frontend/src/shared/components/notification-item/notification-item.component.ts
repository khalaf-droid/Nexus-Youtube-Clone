import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Router } from '@angular/router';

import { type Notification } from '../../../core/models/notification.model';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-notification-item',
  imports: [DatePipe, AvatarComponent],
  standalone: true,
  template: `
    <div
      class="flex items-start gap-4 p-4 hover:bg-surface-variant transition-colors rounded-lg group cursor-pointer"
      [class.bg-surface-variant]="!notification().read"
      [class.bg-opacity-50]="!notification().read"
      (click)="onNotificationClick()"
    >
      <app-avatar
        size="md"
        [src]="notification().sender?.avatar?.url"
        [alt]="notification().sender?.username || 'User'"
      />

      <div class="flex-1 min-w-0">
        <p class="text-sm text-on-surface line-clamp-2">
          <span class="font-medium">{{
            notification().sender?.fullName || notification().sender?.username
          }}</span>
          {{ getActionText() }}
        </p>
        <p class="text-xs text-on-surface-variant mt-1">
          {{ notification().createdAt | date: 'medium' }}
        </p>
      </div>

      <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        @if (!notification().read) {
          <button
            class="p-1.5 hover:bg-surface rounded-full text-on-surface-variant"
            title="Mark as read"
            (click)="$event.stopPropagation(); markAsRead.emit(notification()._id)"
          >
            <span class="material-symbols-rounded text-sm">done</span>
          </button>
        }
        <button
          class="p-1.5 hover:bg-surface rounded-full text-error"
          title="Delete"
          (click)="$event.stopPropagation(); delete.emit(notification()._id)"
        >
          <span class="material-symbols-rounded text-sm">delete</span>
        </button>
      </div>

      @if (!notification().read) {
        <div class="w-2 h-2 rounded-full bg-primary mt-2 shrink-0"></div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationItemComponent {
  readonly notification = input.required<Notification>();
  readonly markAsRead = output<string>();
  readonly delete = output<string>();

  constructor(private router: Router) {}

  getActionText(): string {
    switch (this.notification().type) {
      case 'SUBSCRIPTION':
        return 'subscribed to your channel.';
      case 'COMMENT':
        return `commented: "${this.notification().content}"`;
      case 'REPLY':
        return `replied to your comment: "${this.notification().content}"`;
      case 'VIDEO':
        return `uploaded a new video: "${this.notification().content}"`;
      case 'LIKE':
        return `liked your video.`;
      default:
        return this.notification().content;
    }
  }

  onNotificationClick() {
    const notif = this.notification();
    if (!notif.read) {
      this.markAsRead.emit(notif._id);
    }
    
    if (notif.type === 'SUBSCRIPTION') {
      if (notif.sender?.username) {
        this.router.navigate(['/c', notif.sender.username]);
      }
    } else if (notif.referenceId) {
      this.router.navigate(['/watch', notif.referenceId]);
    }
  }
}
