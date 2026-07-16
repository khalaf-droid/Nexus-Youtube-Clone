import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { type ChannelProfile } from '../../../core/models/channel.model';
import { ChannelService } from '../../../core/services/channel.service';
import { ToastService } from '../../../core/services/toast.service';
import { ChannelHeaderComponent } from '../../../shared/components/channel-header/channel-header.component';
import { ErrorStateComponent } from '../../../shared/components/empty-state/error-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-channel-profile',
  imports: [
    CommonModule,
    DatePipe,
    ChannelHeaderComponent,
    SkeletonLoaderComponent,
    ErrorStateComponent,
  ],
  standalone: true,
  template: `
    <div class="channel-profile-page">
      @if (loading()) {
        <div class="max-w-7xl mx-auto p-6 space-y-6">
          <loading-skeleton
            type="custom"
            customClass="h-48 w-full rounded-b-xl"
          />
          <div class="flex gap-4">
            <loading-skeleton
              type="avatar"
              sizeClass="w-24 h-24 rounded-full"
            />
            <div class="flex-1 space-y-2 pt-4">
              <loading-skeleton
                type="text"
                [lines]="['w-1/3 h-5', 'w-1/4 h-3']"
              />
            </div>
          </div>
        </div>
      } @else if (error()) {
        <error-state
          [message]="errorMsg()"
          [retryFn]="true"
          (retry)="loadProfile()"
        />
      } @else if (profile()) {
        <!-- Shared Channel Header -->
        <channel-header [channel]="profile()!" />

        <!-- About Channel Details -->
        <div class="max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <!-- Left: Description -->
          <div class="md:col-span-2 space-y-4">
            <h2 class="text-lg font-bold text-on-surface">Description</h2>
            <p class="text-sm text-on-surface whitespace-pre-wrap leading-relaxed">
              {{ profile()!.channelDescription || 'This channel does not have a description yet.' }}
            </p>

            @if (profile()!.channelTags && profile()!.channelTags!.length > 0) {
              <div class="pt-4">
                <h3 class="text-sm font-semibold text-on-surface mb-2">Channel Tags</h3>
                <div class="flex flex-wrap gap-2">
                  @for (tag of profile()!.channelTags!; track tag) {
                    <span
                      class="px-2.5 py-1 bg-surface border border-divider text-xs rounded-full text-on-surface-variant"
                    >
                      #{{ tag }}
                    </span>
                  }
                </div>
              </div>
            }
          </div>

          <!-- Right: Analytics / Extra Info -->
          <div class="bg-surface border border-divider rounded-global p-5 space-y-4 self-start">
            <h2 class="text-sm font-bold text-on-surface uppercase tracking-wider">Stats</h2>

            <div
              class="border-t border-divider pt-3 flex flex-col gap-2.5 text-sm text-on-surface-variant"
            >
              <div class="flex items-center gap-3">
                <span class="material-symbols-rounded text-lg text-on-surface-variant"
                  >calendar_today</span
                >
                <span>Joined {{ profile()!.createdAt | date: 'mediumDate' }}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-rounded text-lg text-on-surface-variant">public</span>
                <span>{{ profile()!.email }}</span>
              </div>
            </div>

            <!-- Social Links if any -->
            @if (profile()!.socialLinks) {
              <div class="border-t border-divider pt-3 space-y-2">
                <h3 class="text-xs font-bold text-on-surface uppercase tracking-wider">Links</h3>
                <div class="flex flex-col gap-2">
                  @if (profile()!.socialLinks?.website) {
                    <a
                      target="_blank"
                      class="text-xs text-accent hover:underline flex items-center gap-1.5"
                      [href]="profile()!.socialLinks!.website"
                    >
                      <span class="material-symbols-rounded text-base">language</span>
                      Website
                    </a>
                  }
                  @if (profile()!.socialLinks?.x) {
                    <a
                      target="_blank"
                      class="text-xs text-accent hover:underline flex items-center gap-1.5"
                      [href]="profile()!.socialLinks!.x"
                    >
                      <span class="material-symbols-rounded text-base">public</span>
                      X (Twitter)
                    </a>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChannelProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly channelService = inject(ChannelService);
  private readonly toast = inject(ToastService);

  readonly profile = signal<ChannelProfile | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly errorMsg = signal('');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const username = params.get('username');
      if (username) {
        this.loadProfile(username);
      }
    });
  }

  loadProfile(username = this.route.snapshot.paramMap.get('username')!): void {
    this.loading.set(true);
    this.error.set(false);

    this.channelService.getChannel(username).subscribe({
      next: (res) => {
        this.profile.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(true);
        this.errorMsg.set(err?.error?.message ?? 'Failed to load channel profile');
        this.loading.set(false);
      },
    });
  }
}
