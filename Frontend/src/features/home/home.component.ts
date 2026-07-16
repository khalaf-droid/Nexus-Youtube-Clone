import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';

import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { type User } from '../../core/models/user.model';
import { type Video } from '../../core/models/video.model';
import { ToastService } from '../../core/services/toast.service';
import { VideoService } from '../../core/services/video.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { VideoCardComponent } from '../../shared/components/video-card/video-card.component';
import { InfiniteScrollDirective } from '../../shared/directives/infinite-scroll.directive';

interface Category {
  label: string;
  value: string;
}

const CATEGORIES: Category[] = [
  { label: 'All', value: '' },
  { label: 'Music', value: 'Music' },
  { label: 'Gaming', value: 'Gaming' },
  { label: 'News', value: 'News' },
  { label: 'Sports', value: 'Sports' },
  { label: 'Education', value: 'Education' },
  { label: 'Entertainment', value: 'Entertainment' },
  { label: 'Technology', value: 'Technology' },
  { label: 'Cooking', value: 'Cooking' },
];

const LIMIT = 12;
const SKELETONS = Array(8).fill(null);

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    RouterLink,
    VideoCardComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    InfiniteScrollDirective,
  ],
  standalone: true,
  template: `
    <div class="home-page">
      <!-- Admin Panel Button -->
      @if (authService.currentUser()?.isAdmin) {
        <div class="px-6 py-4 bg-surface border-b border-divider flex items-center justify-between">
          <div>
            <h2 class="text-lg font-bold text-on-surface">Welcome Admin!</h2>
            <p class="text-sm text-on-surface-variant">You have access to the platform control panel.</p>
          </div>
          <a routerLink="/admin" class="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-full font-medium hover:opacity-90 transition-opacity">
            <span class="material-symbols-rounded text-xl">admin_panel_settings</span>
            Go to Control Panel
          </a>
        </div>
      }

      <!-- Category Pills -->
      <div class="category-bar">
        <div class="category-scroll">
          @for (cat of categories; track cat.value) {
            <button
              class="category-pill"
              [class.active]="selectedCategory() === cat.value"
              (click)="selectCategory(cat.value)"
            >
              {{ cat.label }}
            </button>
          }
        </div>
      </div>

      <!-- Video Grid -->
      <div class="video-section">
        @if (loading()) {
          <!-- Skeleton Loading -->
          <div class="video-grid">
            @for (sk of skeletons; track $index) {
              <loading-skeleton type="video-card" />
            }
          </div>
        } @else if (videos().length === 0) {
          <!-- Empty State -->
          <empty-state
            icon="videocam_off"
            title="No videos found"
            [description]="
              selectedCategory()
                ? 'No videos in this category yet.'
                : 'No videos available right now. Check back later!'
            "
            [actionLabel]="selectedCategory() ? 'View All Videos' : ''"
            (action)="selectCategory('')"
          />
        } @else {
          <!-- Video Cards -->
          <div class="video-grid">
            @for (video of videos(); track video._id) {
              <video-card
                layout="grid"
                [video]="video"
              />
            }
          </div>

          <!-- Infinite Scroll Sentinel -->
          @if (currentPage() < totalPages()) {
            <div
              appInfiniteScroll
              class="w-full flex justify-center py-8"
              (scrolled)="loadMore()"
            >
              @if (loadingMore()) {
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              }
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: `
    .home-page {
      min-height: 100vh;
      background: var(--color-background);
    }

    /* ── Category Bar ── */
    .category-bar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: var(--color-background);
      border-bottom: 1px solid var(--color-divider);
      padding: 12px 24px;
    }

    .category-scroll {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
      padding-bottom: 2px;
    }
    .category-scroll::-webkit-scrollbar {
      display: none;
    }

    .category-pill {
      flex-shrink: 0;
      padding: 8px 16px;
      border-radius: 20px;
      border: none;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition:
        background 0.2s,
        color 0.2s,
        transform 0.15s;
      background: var(--color-surface);
      color: var(--color-on-surface-variant);
      font-family: inherit;
    }
    .category-pill:hover {
      background: rgba(255, 204, 0, 0.15);
      color: var(--color-primary);
      transform: translateY(-1px);
    }
    .category-pill.active {
      background: var(--color-primary);
      color: var(--color-on-primary);
      font-weight: 600;
    }

    /* ── Video Section ── */
    .video-section {
      padding: 24px;
    }

    /* ── Video Grid ── */
    .video-grid {
      display: grid;
      gap: 24px;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    }

    /* ── Video Card ── */
    .video-card {
      display: block;
      text-decoration: none;
      cursor: pointer;
    }

    .thumb-wrapper {
      position: relative;
      aspect-ratio: 16/9;
      border-radius: 10px;
      overflow: hidden;
      background: var(--color-surface);
    }

    .thumb-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }
    .video-card:hover .thumb-img {
      transform: scale(1.05);
    }

    .thumb-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.4) 0%, transparent 50%);
      opacity: 0;
      transition: opacity 0.25s;
    }
    .video-card:hover .thumb-overlay {
      opacity: 1;
    }

    .duration-badge {
      position: absolute;
      bottom: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.85);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 4px;
      letter-spacing: 0.3px;
    }

    .play-btn-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.25s;
    }
    .video-card:hover .play-btn-overlay {
      opacity: 1;
    }
    .play-icon {
      font-size: 52px;
      color: var(--color-primary);
      filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.6));
    }

    /* ── Card Info ── */
    .card-info {
      display: flex;
      gap: 12px;
      margin-top: 12px;
    }

    .avatar-wrap {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      overflow: hidden;
      background: var(--color-surface-variant);
      flex-shrink: 0;
    }

    .owner-avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .card-meta {
      flex: 1;
      min-width: 0;
    }

    .card-title {
      font-size: 14px;
      font-weight: 500;
      color: var(--color-on-surface);
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin: 0 0 4px;
      transition: color 0.2s;
    }
    .video-card:hover .card-title {
      color: var(--color-accent);
    }

    .card-channel,
    .card-stats {
      font-size: 12px;
      color: var(--color-on-surface-variant);
      margin: 0;
      line-height: 1.5;
    }

    .meta-dot {
      margin: 0 4px;
    }

    /* ── Skeleton ── */
    .skeleton-card {
      display: block;
    }

    .skeleton-thumb {
      aspect-ratio: 16/9;
      border-radius: 10px;
      background: var(--color-surface-variant);
      animation: pulse 1.6s ease-in-out infinite;
    }

    .skeleton-info {
      display: flex;
      gap: 12px;
      margin-top: 12px;
    }

    .skeleton-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--color-surface-variant);
      flex-shrink: 0;
      animation: pulse 1.6s ease-in-out infinite;
    }

    .skeleton-text-block {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .skeleton-line {
      height: 14px;
      border-radius: 6px;
      background: var(--color-surface-variant);
      animation: pulse 1.6s ease-in-out infinite;
    }
    .skeleton-line.short {
      height: 11px;
    }
    .skeleton-line.w-3\\/4 {
      width: 75%;
    }
    .skeleton-line.w-1\\/2 {
      width: 50%;
    }

    @keyframes pulse {
      0%,
      100% {
        opacity: 1;
      }
      50% {
        opacity: 0.4;
      }
    }

    /* ── Empty State ── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 50vh;
      text-align: center;
      gap: 16px;
      padding: 48px 24px;
    }

    .empty-icon {
      width: 88px;
      height: 88px;
      border-radius: 50%;
      background: var(--color-surface);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid rgba(255, 204, 0, 0.2);
    }
    .empty-icon .material-symbols-rounded {
      font-size: 40px;
      color: var(--color-primary);
    }

    .empty-title {
      font-size: 22px;
      font-weight: 600;
      color: var(--color-on-surface);
      margin: 0;
    }

    .empty-desc {
      font-size: 14px;
      color: var(--color-on-surface-variant);
      margin: 0;
      max-width: 360px;
      line-height: 1.6;
    }

    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: 20px;
      border: 1.5px solid var(--color-primary);
      background: transparent;
      color: var(--color-primary);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition:
        background 0.2s,
        transform 0.15s;
      font-family: inherit;
    }
    .btn-secondary:hover {
      background: rgba(255, 204, 0, 0.1);
      transform: translateY(-1px);
    }
    .btn-secondary .material-symbols-rounded {
      font-size: 18px;
    }

    /* ── Pagination ── */
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      margin-top: 40px;
      flex-wrap: wrap;
    }

    .page-btn {
      min-width: 40px;
      height: 40px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1.5px solid var(--color-divider);
      background: var(--color-surface);
      color: var(--color-on-surface);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition:
        background 0.2s,
        border-color 0.2s,
        color 0.2s,
        transform 0.15s;
      font-family: inherit;
    }
    .page-btn:hover:not(:disabled) {
      background: rgba(255, 204, 0, 0.1);
      border-color: var(--color-primary);
      color: var(--color-primary);
      transform: translateY(-1px);
    }
    .page-btn.active {
      background: var(--color-primary);
      border-color: var(--color-primary);
      color: var(--color-on-primary);
      font-weight: 700;
    }
    .page-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    .page-btn .material-symbols-rounded {
      font-size: 20px;
    }

    .page-ellipsis {
      color: var(--color-on-surface-variant);
      padding: 0 4px;
      font-size: 14px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly videoService = inject(VideoService);
  private readonly toast = inject(ToastService);
  protected readonly authService = inject(AuthService);

  readonly categories = CATEGORIES;
  readonly skeletons = SKELETONS;

  readonly videos = signal<Video[]>([]);
  readonly loading = signal(false);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);
  readonly selectedCategory = signal('');

  readonly loadingMore = signal(false);

  ngOnInit(): void {
    this.loadVideos();
  }

  selectCategory(value: string): void {
    this.selectedCategory.set(value);
    this.currentPage.set(1);
    this.videos.set([]);
    this.loadVideos();
  }

  loadMore(): void {
    if (this.loadingMore() || this.currentPage() >= this.totalPages()) return;
    this.currentPage.update((p) => p + 1);
    this.loadVideos(true);
  }

  private loadVideos(append = false): void {
    if (append) {
      this.loadingMore.set(true);
    } else {
      this.loading.set(true);
    }
    const params: Record<string, unknown> = {
      page: this.currentPage(),
      limit: LIMIT,
      sortBy: 'createdAt',
      sortType: 'desc',
    };
    const cat = this.selectedCategory();
    if (cat) params['category'] = cat;

    this.videoService.getVideos(params as Parameters<VideoService['getVideos']>[0]).subscribe({
      next: (res) => {
        if (append) {
          this.videos.update((v) => [...v, ...(res.data.videos ?? [])]);
        } else {
          this.videos.set(res.data.videos ?? []);
        }
        this.totalPages.set(res.data.totalPages ?? 1);
        this.loading.set(false);
        this.loadingMore.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load videos.');
        this.loading.set(false);
        this.loadingMore.set(false);
      },
    });
  }

  formatDuration(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  getOwnerAvatar(video: Video): string {
    const owner = video.owner as User;
    return owner?.avatar?.url ?? 'assets/default-avatar.svg';
  }

  getOwnerName(video: Video): string {
    const owner = video.owner as User;
    return owner?.fullName ?? owner?.username ?? 'Unknown';
  }
}
