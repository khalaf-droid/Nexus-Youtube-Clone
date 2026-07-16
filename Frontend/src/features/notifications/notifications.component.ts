import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { type Notification, type NotificationType } from '../../core/models/notification.model';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';

const NOTIFICATION_ICONS: Record<NotificationType, string> = {
  SUBSCRIPTION: 'person_add',
  COMMENT: 'chat_bubble',
  REPLY: 'reply',
  VIDEO: 'videocam',
  LIKE: 'thumb_up',
  SYSTEM: 'info',
};

const NOTIFICATION_ICON_CLASSES: Record<NotificationType, string> = {
  SUBSCRIPTION: 'bg-primary/10 text-primary',
  COMMENT: 'bg-accent/10 text-accent',
  REPLY: 'bg-success/10 text-success',
  VIDEO: 'bg-warning/10 text-warning',
  LIKE: 'bg-info/10 text-info',
  SYSTEM: 'bg-error/10 text-error',
};

@Component({
  selector: 'app-notifications',
  imports: [
    CommonModule,
    DatePipe,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  standalone: true,
  template: `
    <div class="notifications-page max-w-3xl mx-auto p-4 lg:p-6">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-xl font-bold text-on-surface flex items-center gap-2">
          <span class="material-symbols-rounded text-primary">notifications</span>
          Notifications
        </h1>
        @if (notifications().length > 0) {
          <button
            class="px-4 py-2 border border-divider text-xs font-semibold hover:bg-surface-variant rounded-full text-on-surface transition-colors"
            (click)="markAllRead()"
          >
            Mark all read
          </button>
        }
      </div>

      <div class="flex flex-col gap-3">
        @if (loading()) {
          @for (s of [1, 2, 3, 4]; track s) {
            <div
              class="flex gap-4 p-4 bg-surface border border-divider rounded-global animate-pulse"
            >
              <loading-skeleton
                type="avatar"
                sizeClass="w-10 h-10 shrink-0"
              />
              <div class="flex-1 space-y-2">
                <loading-skeleton
                  type="text"
                  [lines]="['w-3/4 h-4', 'w-1/4 h-3']"
                />
              </div>
            </div>
          }
        } @else if (notifications().length === 0) {
          <empty-state
            icon="notifications"
            title="All caught up"
            description="You don't have any notifications right now."
          />
        } @else {
          @for (notif of notifications(); track notif._id) {
            <div
              class="flex items-start gap-4 p-4 bg-surface border rounded-global transition-colors cursor-pointer"
              [class.border-divider]="notif.read"
              [class.border-primary]="!notif.read"
              (click)="onNotificationClick(notif)"
            >
              <!-- Icon Indicator based on type -->
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                [ngClass]="getIconClass(notif.type)"
              >
                <span class="material-symbols-rounded text-xl">{{ getIconName(notif.type) }}</span>
              </div>

              <!-- Message Details -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold text-on-surface">
                    {{ notif.sender?.fullName || notif.sender?.username || 'Unknown User' }}
                  </span>
                  @if (!notif.read) {
                    <span
                      class="w-2 h-2 rounded-full bg-primary"
                      aria-label="Unread notification"
                    ></span>
                  }
                </div>
                <p class="text-sm text-on-surface mt-1 leading-snug">{{ notif.content }}</p>
                <span class="text-[10px] text-on-surface-variant mt-1.5 block">
                  {{ notif.createdAt | date: 'medium' }}
                </span>
              </div>

              <!-- Quick action triggers -->
              <div class="shrink-0 flex items-center gap-1">
                @if (!notif.read) {
                  <button
                    class="p-1.5 hover:bg-surface-variant hover:text-accent rounded-full transition-colors text-on-surface-variant"
                    title="Mark as read"
                    (click)="$event.stopPropagation(); markAsRead(notif._id)"
                  >
                    <span class="material-symbols-rounded text-lg">done</span>
                  </button>
                }
                <button
                  class="p-1.5 hover:bg-surface-variant hover:text-error rounded-full transition-colors text-on-surface-variant"
                  title="Delete notification"
                  (click)="$event.stopPropagation(); deleteNotification(notif._id)"
                >
                  <span class="material-symbols-rounded text-lg">delete</span>
                </button>
              </div>
            </div>
          }

          <div class="mt-6">
            <app-pagination
              [currentPage]="currentPage()"
              [totalPages]="totalPages()"
              (pageChange)="onPageChange($event)"
            />
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsComponent implements OnInit {
  private readonly notificationService = inject(NotificationService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly notifications = signal<Notification[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading.set(true);
    this.notificationService.getNotifications(this.currentPage(), 12).subscribe({
      next: (res) => {
        this.notifications.set(res.data.notifications ?? []);
        this.totalPages.set(res.data.totalPages ?? 1);
        this.currentPage.set(res.data.currentPage ?? 1);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load notifications');
        this.loading.set(false);
      },
    });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadNotifications();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getIconName(type: NotificationType): string {
    return NOTIFICATION_ICONS[type] ?? 'notifications';
  }

  getIconClass(type: NotificationType): string {
    return NOTIFICATION_ICON_CLASSES[type] ?? 'bg-surface-variant text-on-surface';
  }

  markAsRead(id: string): void {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        this.notifications.update((list) =>
          list.map((n) => (n._id === id ? { ...n, read: true } : n)),
        );
        this.toast.success('Notification marked as read');
      },
    });
  }

  markAllRead(): void {
    this.notificationService.markAllRead().subscribe({
      next: () => {
        this.notifications.update((list) => list.map((n) => ({ ...n, read: true })));
        this.toast.success('All notifications marked as read');
      },
    });
  }

  deleteNotification(id: string): void {
    this.notificationService.deleteNotification(id).subscribe({
      next: () => {
        this.notifications.update((list) => list.filter((n) => n._id !== id));
        this.toast.success('Notification deleted');
      },
    });
  }

  onNotificationClick(notif: Notification): void {
    if (!notif.read) {
      this.markAsRead(notif._id);
    }
    
    if (notif.type === 'SUBSCRIPTION') {
      if (notif.sender?.username) {
        this.router.navigate(['/c', notif.sender.username]);
      }
    } else if (notif.type === 'SYSTEM') {
      // For system notifications (like suspensions/bans), maybe navigate to profile settings or do nothing
      // We could navigate to a dedicated info page or settings
      this.toast.info(notif.content);
    } else if (notif.referenceId) {
      const queryParams: any = {};
      if ((notif.type === 'COMMENT' || notif.type === 'REPLY') && notif.entityId) {
        queryParams.commentId = notif.entityId;
      } else if (notif.type === 'LIKE') {
        queryParams.action = 'like';
      }
      this.router.navigate(['/watch', notif.referenceId], { queryParams });
    }
  }
}
