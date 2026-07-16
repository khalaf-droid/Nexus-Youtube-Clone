import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { type ChannelProfile } from '../../../core/models/channel.model';
import { CompactNumberPipe } from '../../pipes/compact-number.pipe';
import { SubscribeButtonComponent } from '../subscribe-button/subscribe-button.component';

@Component({
  selector: 'channel-header',
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    SubscribeButtonComponent,
    CompactNumberPipe,
  ],
  standalone: true,
  template: `
    <div class="channel-header-container bg-background">
      <!-- Channel Banner -->
      <div
        class="relative w-full h-36 sm:h-48 md:h-56 bg-surface-variant overflow-hidden rounded-b-global"
      >
        @if (channel().coverImage?.url) {
          <img
            class="w-full h-full object-cover"
            [src]="channel().coverImage!.url"
            [alt]="channel().fullName"
          />
        } @else {
          <!-- Sleek Nexus Gold Gradient Fallback -->
          <div
            class="w-full h-full bg-gradient-to-r from-surface to-background flex items-center justify-center"
          >
            <span class="material-symbols-rounded text-6xl text-on-surface-variant opacity-15"
              >play_circle</span
            >
          </div>
        }
      </div>

      <!-- Channel Summary -->
      <div
        class="max-w-7xl mx-auto px-4 md:px-6 pt-6 flex flex-col md:flex-row md:items-start gap-6 border-b border-divider pb-4"
      >
        <!-- Avatar -->
        <div
          class="w-20 h-20 md:w-28 md:h-28 rounded-full overflow-hidden shrink-0 bg-surface border-4 border-background -mt-10 md:-mt-14 z-10 shadow-dark"
        >
          <img
            class="w-full h-full object-cover"
            [src]="avatarUrl()"
            [alt]="channel().fullName"
          />
        </div>

        <!-- Meta Details -->
        <div class="flex-1 min-w-0 md:mt-2">
          <div class="flex items-center gap-2">
            <h1 class="text-xl md:text-2xl font-bold text-on-surface truncate">
              {{ channel().fullName }}
            </h1>
            @if (channel().isVerified) {
              <span
                class="material-symbols-rounded text-accent text-lg"
                title="Verified Creator"
                style="font-variation-settings: 'FILL' 1;"
              >
                verified
              </span>
            }
          </div>
          <p class="text-sm text-on-surface-variant mt-1">
            &#64;{{ channel().username }} ·
            {{ channel().subscribersCount || 0 | compactNumber }} subscribers ·
            {{ channel().videosCount || 0 | compactNumber }} videos
          </p>
          @if (channel().channelDescription) {
            <p class="text-xs md:text-sm text-on-surface-variant mt-2 line-clamp-2 leading-relaxed">
              {{ channel().channelDescription }}
            </p>
          }
        </div>

        <!-- Subscribe Button -->
        <div class="shrink-0 self-start md:self-center">
          <app-subscribe-button
            [channelId]="channel()._id"
            [initialSubscribed]="channel().isSubscribed ?? false"
          />
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="max-w-7xl mx-auto px-4 md:px-6 mt-1 flex gap-2">
        <a
          routerLinkActive="border-primary text-primary"
          class="px-4 py-3 text-sm font-semibold border-b-2 border-transparent text-on-surface-variant hover:text-on-surface transition-colors"
          [routerLink]="['/c', channel().username]"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          About
        </a>
        <a
          routerLinkActive="border-primary text-primary"
          class="px-4 py-3 text-sm font-semibold border-b-2 border-transparent text-on-surface-variant hover:text-on-surface transition-colors"
          [routerLink]="['/c', channel().username, 'videos']"
        >
          Videos
        </a>
        <a
          routerLinkActive="border-primary text-primary"
          class="px-4 py-3 text-sm font-semibold border-b-2 border-transparent text-on-surface-variant hover:text-on-surface transition-colors"
          [routerLink]="['/c', channel().username, 'playlists']"
        >
          Playlists
        </a>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelHeaderComponent {
  readonly channel = input.required<ChannelProfile>();

  avatarUrl(): string {
    return this.channel().avatar?.url ?? `https://i.pravatar.cc/112?u=${this.channel()._id}`;
  }
}
