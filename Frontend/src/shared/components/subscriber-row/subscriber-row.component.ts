import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { type User } from '../../../core/models/user.model';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-subscriber-row',
  imports: [RouterLink, DatePipe, AvatarComponent],
  standalone: true,
  template: `
    <div
      class="flex items-center justify-between p-4 hover:bg-surface-variant transition-colors rounded-lg group"
    >
      <div
        class="flex items-center gap-4 cursor-pointer"
        [routerLink]="['/c', subscriber().username]"
      >
        <app-avatar
          size="lg"
          [src]="subscriber().avatar?.url"
          [alt]="subscriber().username"
        />
        <div>
          <h4 class="text-sm font-medium text-on-surface group-hover:text-accent transition-colors">
            {{ subscriber().fullName || subscriber().username }}
          </h4>
          <p class="text-xs text-on-surface-variant mt-0.5">{{ subscriber().username }}</p>
        </div>
      </div>
      <div class="text-xs text-on-surface-variant">
        Subscribed {{ subscribedAt() | date: 'mediumDate' }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscriberRowComponent {
  readonly subscriber = input.required<User>();
  readonly subscribedAt = input.required<string>();
}
