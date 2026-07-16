import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';

import { type User } from '../../../core/models/user.model';
import { SubscriptionService } from '../../../core/services/subscription.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { SubscribeButtonComponent } from '../../../shared/components/subscribe-button/subscribe-button.component';

@Component({
  selector: 'app-studio-subscribers',
  imports: [
    CommonModule,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
    SubscribeButtonComponent,
  ],
  standalone: true,
  template: `
    <div class="studio-subscribers space-y-6">
      <div>
        <h1 class="text-xl font-bold text-on-surface">Channel Subscribers</h1>
        <p class="text-sm text-on-surface-variant mt-1">
          View users who are currently subscribed to your channel.
        </p>
      </div>

      <div class="bg-surface border border-divider rounded-global overflow-hidden shadow-dark">
        @if (loading()) {
          <div class="p-6 space-y-4">
            @for (s of [1, 2, 3, 4, 5]; track s) {
              <div class="flex items-center gap-4 animate-pulse">
                <loading-skeleton
                  type="avatar"
                  sizeClass="w-12 h-12 rounded-full"
                />
                <div class="flex-1">
                  <loading-skeleton
                    type="text"
                    [lines]="['w-1/3 h-4', 'w-1/4 h-3 mt-2']"
                  />
                </div>
                <loading-skeleton
                  type="button"
                  sizeClass="w-24 h-10 rounded-full"
                />
              </div>
            }
          </div>
        } @else if (subscribers().length === 0) {
          <empty-state
            icon="people"
            title="No subscribers yet"
            description="Subscribers will appear here once they follow your channel."
          />
        } @else {
          <div class="divide-y divide-divider">
            @for (sub of subscribers(); track sub._id) {
              <div
                class="flex items-center justify-between p-4 hover:bg-surface-variant/30 transition-colors"
              >
                <div class="flex items-center gap-4">
                  <div
                    class="w-12 h-12 rounded-full overflow-hidden bg-surface-variant border border-divider shrink-0"
                  >
                    <img
                      class="w-full h-full object-cover"
                      [src]="getAvatarUrl(sub)"
                      [alt]="sub.fullName"
                    />
                  </div>
                  <div class="flex flex-col">
                    <span class="text-sm font-semibold text-on-surface">
                      {{ sub.fullName || sub.username }}
                    </span>
                    <span class="text-xs text-on-surface-variant mt-0.5">
                      &#64;{{ sub.username }}
                      @if (sub.subscribersCount) {
                        • {{ sub.subscribersCount }} subscribers
                      }
                    </span>
                  </div>
                </div>

                <!-- NOTE: We assume sub.isSubscribedTo might exist from backend, otherwise we pass false. -->
                <app-subscribe-button
                  [channelId]="sub._id"
                  [initialSubscribed]="getIsSubscribedTo(sub)"
                />
              </div>
            }
          </div>

          <div class="p-4 border-t border-divider">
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
export class StudioSubscribersComponent implements OnInit {
  private readonly subscriptionService = inject(SubscriptionService);
  private readonly toast = inject(ToastService);

  readonly subscribers = signal<User[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);
  readonly itemsPerPage = 10;

  ngOnInit(): void {
    this.loadSubscribers();
  }

  loadSubscribers(): void {
    this.loading.set(true);
    this.subscriptionService
      .getChannelSubscribers(this.currentPage(), this.itemsPerPage)
      .subscribe({
        next: (res) => {
          this.subscribers.set(res.data.subscribers ?? []);

          // Calculate total pages if totalResults is provided
          if (res.data.totalResults) {
            this.totalPages.set(Math.ceil(res.data.totalResults / this.itemsPerPage));
          } else {
            this.totalPages.set(1);
          }

          this.loading.set(false);
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to load subscribers');
          this.loading.set(false);
        },
      });
  }

  getAvatarUrl(sub: User): string {
    return (
      sub.avatar?.url ||
      `https://ui-avatars.com/api/?name=${sub.fullName || sub.username}&background=random`
    );
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadSubscribers();
  }

  getIsSubscribedTo(sub: User): boolean {
    return !!(sub as any).isSubscribedTo;
  }
}
