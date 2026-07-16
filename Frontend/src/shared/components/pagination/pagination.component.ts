import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  imports: [NgClass],
  standalone: true,
  template: `
    @if (totalPages() > 1) {
      <nav
        class="flex items-center justify-center gap-1"
        aria-label="Pagination"
      >
        <!-- Previous -->
        <button
          class="w-9 h-9 flex items-center justify-center rounded-lg border border-divider hover:bg-surface-variant transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Previous page"
          [disabled]="currentPage() <= 1"
          (click)="onPageChange(currentPage() - 1)"
        >
          <span class="material-symbols-rounded text-base">chevron_left</span>
        </button>

        <!-- Pages -->
        @for (page of visiblePages(); track page) {
          @if (page === -1) {
            <span class="w-9 h-9 flex items-center justify-center text-on-surface-variant text-sm"
              >…</span
            >
          } @else {
            <button
              class="w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium border transition-colors"
              [ngClass]="
                page === currentPage()
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface border-divider hover:bg-surface-variant text-on-surface'
              "
              [attr.aria-current]="page === currentPage() ? 'page' : null"
              (click)="onPageChange(page)"
            >
              {{ page }}
            </button>
          }
        }

        <!-- Next -->
        <button
          class="w-9 h-9 flex items-center justify-center rounded-lg border border-divider hover:bg-surface-variant transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Next page"
          [disabled]="currentPage() >= totalPages()"
          (click)="onPageChange(currentPage() + 1)"
        >
          <span class="material-symbols-rounded text-base">chevron_right</span>
        </button>
      </nav>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  readonly currentPage = input<number>(1);
  readonly totalPages = input<number>(1);
  readonly pageChange = output<number>();

  readonly visiblePages = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: number[] = [1];
    if (current > 3) pages.push(-1); // ellipsis
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (current < total - 2) pages.push(-1);
    pages.push(total);
    return pages;
  });

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }
}
