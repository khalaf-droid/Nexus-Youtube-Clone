import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { type Video } from '../../../core/models/video.model';
import { ToastService } from '../../../core/services/toast.service';
import { VideoService } from '../../../core/services/video.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { VideoCardComponent } from '../../../shared/components/video-card/video-card.component';
import { InfiniteScrollDirective } from '../../../shared/directives/infinite-scroll.directive';

@Component({
  selector: 'app-search',
  imports: [
    CommonModule,
    VideoCardComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    InfiniteScrollDirective,
  ],
  standalone: true,
  template: `
    <div class="search-results-page max-w-6xl mx-auto p-4 lg:p-6">
      <!-- Search Query Info -->
      @if (searchQuery()) {
        <h1 class="text-base lg:text-lg font-semibold text-on-surface mb-6 flex items-center gap-2">
          <span>Search results for:</span>
          <span class="text-accent">"{{ searchQuery() }}"</span>
        </h1>
      }

      <!-- Results Grid -->
      <div class="flex flex-col gap-5">
        @if (loading()) {
          @for (s of [1, 2, 3, 4, 5]; track s) {
            <loading-skeleton type="list" />
          }
        } @else if (videos().length === 0) {
          <empty-state
            icon="search_off"
            title="No results found"
            description="Try checking your spelling or use more general keywords."
          />
        } @else {
          <!-- Render list of horizontal video cards -->
          @for (video of videos(); track video._id) {
            <video-card
              layout="list"
              [video]="video"
            />
          }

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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly videoService = inject(VideoService);
  private readonly toast = inject(ToastService);

  readonly searchQuery = signal('');
  readonly videos = signal<Video[]>([]);
  readonly loading = signal(false);
  readonly loadingMore = signal(false);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const q = params['query'] || '';
      this.searchQuery.set(q);
      this.videos.set([]);
      this.currentPage.set(1);
      this.loadResults();
    });
  }

  loadMore(): void {
    if (this.loadingMore() || this.currentPage() >= this.totalPages()) return;
    this.currentPage.update((p) => p + 1);
    this.loadResults(true);
  }

  loadResults(append = false): void {
    if (append) {
      this.loadingMore.set(true);
    } else {
      this.loading.set(true);
    }
    this.videoService
      .getVideos({
        query: this.searchQuery(),
        page: this.currentPage(),
        limit: 10,
        sortBy: 'createdAt',
        sortType: 'desc',
      })
      .subscribe({
        next: (res) => {
          if (append) {
            this.videos.update((list) => [...list, ...(res.data.videos ?? [])]);
          } else {
            this.videos.set(res.data.videos ?? []);
          }
          this.totalPages.set(res.data.totalPages ?? 1);
          this.currentPage.set(res.data.currentPage ?? 1);
          this.loading.set(false);
          this.loadingMore.set(false);
        },
        error: (err) => {
          this.toast.error(err?.error?.message ?? 'Failed to perform search.');
          this.loading.set(false);
          this.loadingMore.set(false);
        },
      });
  }
}
