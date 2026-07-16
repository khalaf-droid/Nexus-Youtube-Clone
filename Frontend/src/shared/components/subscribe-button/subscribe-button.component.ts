import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  type OnInit,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { SubscriptionService } from '../../../core/services/subscription.service';

@Component({
  selector: 'app-subscribe-button',
  standalone: true,
  template: `
    @if (visible()) {
      <button
        type="button"
        class="px-4 py-2 rounded-full font-medium transition-colors"
        [class.btn-primary]="!subscribed()"
        [class.bg-surface-container-high]="subscribed()"
        [class.text-on-surface]="subscribed()"
        (click)="toggle()"
      >
        {{ subscribed() ? 'Subscribed' : 'Subscribe' }}
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscribeButtonComponent implements OnInit {
  private readonly subscriptionService = inject(SubscriptionService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly channelId = input.required<string>();
  readonly initialSubscribed = input(false);

  readonly subscribed = signal(false);
  readonly visible = signal(true);

  ngOnInit(): void {
    this.subscribed.set(this.initialSubscribed());
    const user = this.auth.currentUser();
    if (user && user._id === this.channelId()) {
      this.visible.set(false);
    }
  }

  toggle(): void {
    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/login']);
      return;
    }

    const prev = this.subscribed();
    this.subscribed.update((v) => !v);

    this.subscriptionService.toggleSubscription(this.channelId()).subscribe({
      next: (res) => this.subscribed.set(res.data.subscribed),
      error: () => this.subscribed.set(prev),
    });
  }
}
