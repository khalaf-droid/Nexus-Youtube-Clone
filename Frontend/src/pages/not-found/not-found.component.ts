import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  standalone: true,
  template: `
    <div
      class="relative min-h-screen bg-background flex items-center justify-center overflow-hidden px-6"
    >
      <!-- Ambient glow blobs -->
      <div
        class="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <!-- Gold glow top-left -->
        <div
          class="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-primary/10 blur-[120px]"
        ></div>
        <!-- Accent glow bottom-right -->
        <div
          class="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-accent/8 blur-[140px]"
        ></div>
        <!-- Subtle center glow -->
        <div
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-primary/5 blur-[100px]"
        ></div>
      </div>

      <!-- Decorative grid pattern -->
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.04]"
        style="background-image: linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px); background-size: 48px 48px;"
        aria-hidden="true"
      ></div>

      <!-- Main content card -->
      <div class="relative z-10 max-w-xl w-full text-center">
        <!-- Nexus brand badge -->
        <div
          class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 mb-8"
        >
          <span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          <span class="text-xs font-semibold text-primary tracking-[0.15em] uppercase">Nexus</span>
        </div>

        <!-- 404 display -->
        <div class="relative select-none mb-4">
          <h1
            class="text-[9rem] sm:text-[12rem] font-black leading-none tracking-tighter"
            style="background: linear-gradient(135deg, #FFCC00 0%, #FFE066 40%, #FF9F00 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;"
          >
            404
          </h1>
          <!-- Reflection / shadow effect -->
          <div
            class="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
            style="background: linear-gradient(to top, var(--color-background), transparent);"
            aria-hidden="true"
          ></div>
        </div>

        <!-- Heading -->
        <h2 class="text-2xl sm:text-3xl font-bold text-on-background mb-3 tracking-tight">
          Page not found
        </h2>

        <!-- Subheading -->
        <p class="text-on-surface-variant text-base leading-relaxed mb-10 max-w-sm mx-auto">
          The page you're looking for doesn't exist, was moved, or you may have followed a broken
          link.
        </p>

        <!-- Actions -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <!-- Primary CTA -->
          <a
            routerLink="/"
            class="group inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-on-primary transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary hover:scale-105 active:scale-95"
            style="background: linear-gradient(135deg, #FFCC00, #FFE066);"
          >
            <span
              class="material-symbols-rounded text-xl group-hover:-translate-x-0.5 transition-transform duration-150"
              >home</span
            >
            Go Home
          </a>

          <!-- Secondary CTA -->
          <button
            type="button"
            class="inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-on-surface border border-divider bg-surface-variant hover:bg-surface-container-highest transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent hover:scale-105 active:scale-95"
            (click)="goBack()"
          >
            <span class="material-symbols-rounded text-xl">arrow_back</span>
            Go Back
          </button>
        </div>

        <!-- Decorative divider -->
        <div class="flex items-center gap-4 my-10">
          <div class="flex-1 h-px bg-divider"></div>
          <span class="text-xs text-on-surface-variant font-medium tracking-widest uppercase"
            >or explore</span
          >
          <div class="flex-1 h-px bg-divider"></div>
        </div>

        <!-- Quick links -->
        <div class="flex flex-wrap justify-center gap-3">
          @for (link of quickLinks; track link.label) {
            <a
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-on-surface-variant border border-divider bg-surface hover:text-on-surface hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
              [routerLink]="link.path"
              [queryParams]="link.queryParams || null"
            >
              <span class="material-symbols-rounded text-base">{{ link.icon }}</span>
              {{ link.label }}
            </a>
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent {
  readonly quickLinks = [
    { label: 'Home', path: '/', icon: 'home' },
    { label: 'Trending', path: '/search', queryParams: { query: 'trending' }, icon: 'trending_up' },
    { label: 'Subscriptions', path: '/feed/subscriptions', icon: 'subscriptions' },
    { label: 'Library', path: '/feed/playlists', icon: 'video_library' },
  ];

  goBack(): void {
    history.back();
  }
}
