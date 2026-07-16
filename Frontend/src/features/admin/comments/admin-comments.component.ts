import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import type { Comment } from '../../../core/models/comment.model';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-admin-comments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-textPrimary">Manage Comments</h1>
          <p class="text-textSecondary mt-1">Review, hide, or delete user comments</p>
        </div>
      </div>

      <!-- Filters and Actions -->
      <div class="flex flex-col sm:flex-row justify-between gap-4">
        <div class="flex items-center gap-2">
          <!-- Search -->
          <div class="relative w-full sm:w-64">
            <span class="material-symbols-rounded absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary text-xl">search</span>
            <input 
              type="text" 
              [ngModel]="searchQuery()"
              (ngModelChange)="onSearchChange($event)"
              placeholder="Search comments..." 
              class="w-full bg-surface border border-divider rounded-full pl-10 pr-4 py-2 text-sm text-textPrimary focus:outline-none focus:border-primary transition-colors placeholder:text-textSecondary"
            />
          </div>
          
          <select
            [ngModel]="filterVisibility()"
            (ngModelChange)="filterVisibility.set($event); onFilterChange()"
            class="h-10 bg-surface border border-divider rounded-full px-4 text-sm text-textPrimary focus:outline-none focus:border-primary"
          >
            <option value="all">All Comments</option>
            <option value="visible">Visible Only</option>
            <option value="hidden">Hidden Only</option>
          </select>
        </div>

        @if (selectedComments().size > 0) {
          <div class="flex items-center gap-3 bg-error/10 px-4 py-2 rounded-full border border-error/20">
            <span class="text-sm font-semibold text-error">{{ selectedComments().size }} selected</span>
            <button 
              (click)="bulkDelete()"
              class="text-xs bg-error text-white px-3 py-1.5 rounded-full font-medium hover:bg-error/90 transition-colors"
            >
              Delete Selected
            </button>
          </div>
        }
      </div>

      <!-- Table -->
      <div class="bg-surface border border-divider rounded-global overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-textPrimary">
            <thead class="bg-divider/30 text-textSecondary text-xs uppercase font-semibold">
              <tr>
                <th class="px-4 py-4 w-10">
                  <input type="checkbox" [checked]="isAllSelected()" (change)="toggleSelectAll()" class="rounded border-divider bg-background text-primary focus:ring-primary/20 cursor-pointer" />
                </th>
                <th class="px-6 py-4">Comment</th>
                <th class="px-6 py-4">Author</th>
                <th class="px-6 py-4">Video</th>
                <th class="px-6 py-4">Status</th>
                <th class="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-divider">
              @if (isLoading()) {
                @for (i of [1,2,3,4,5]; track i) {
                  <tr class="animate-pulse">
                    <td class="px-4 py-4"><div class="h-4 w-4 bg-divider rounded"></div></td>
                    <td class="px-6 py-4"><div class="h-10 w-48 bg-divider rounded"></div></td>
                    <td class="px-6 py-4"><div class="h-8 w-24 bg-divider rounded"></div></td>
                    <td class="px-6 py-4"><div class="h-12 w-32 bg-divider rounded"></div></td>
                    <td class="px-6 py-4"><div class="h-6 w-16 bg-divider rounded"></div></td>
                    <td class="px-6 py-4"><div class="h-8 w-20 bg-divider rounded ml-auto"></div></td>
                  </tr>
                }
              } @else if (comments().length === 0) {
                <tr>
                  <td colspan="6" class="px-6 py-12 text-center text-textSecondary">
                    <span class="material-symbols-rounded text-4xl mb-2">forum</span>
                    <p>No comments found.</p>
                  </td>
                </tr>
              } @else {
                @for (comment of comments(); track comment._id) {
                  <tr class="hover:bg-divider/20 transition-colors" [class.bg-error/5]="selectedComments().has(comment._id)">
                    <td class="px-4 py-4">
                      <input type="checkbox" [checked]="selectedComments().has(comment._id)" (change)="toggleSelect(comment._id)" class="rounded border-divider bg-background text-primary focus:ring-primary/20 cursor-pointer" />
                    </td>
                    <td class="px-6 py-4 max-w-sm">
                      <p class="text-sm line-clamp-2" [class.line-through]="comment.isHidden" [class.text-textSecondary]="comment.isHidden">{{ comment.content }}</p>
                      <p class="text-[10px] text-textSecondary mt-1">{{ comment.createdAt | date:'medium' }}</p>
                    </td>
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-2">
                        <img [src]="comment.owner?.avatar || 'https://ui-avatars.com/api/?name=' + comment.owner?.fullName" class="w-6 h-6 rounded-full object-cover" />
                        <span class="font-medium text-xs">@{{ comment.owner?.username || 'Unknown' }}</span>
                      </div>
                    </td>
                    <td class="px-6 py-4">
                      @if (comment.video) {
                        <div class="flex items-center gap-2 max-w-[150px]">
                          <img [src]="comment.video.thumbnail?.url" class="w-10 h-6 object-cover rounded bg-black flex-shrink-0" />
                          <span class="text-xs truncate" [title]="comment.video.title">{{ comment.video.title }}</span>
                        </div>
                      } @else {
                        <span class="text-xs text-textSecondary italic">Deleted</span>
                      }
                    </td>
                    <td class="px-6 py-4">
                      @if (comment.isHidden) {
                        <span class="inline-flex items-center gap-1 px-2 py-1 rounded bg-warning/10 text-warning text-[10px] font-bold uppercase tracking-wider">Hidden</span>
                      } @else {
                        <span class="inline-flex items-center gap-1 px-2 py-1 rounded bg-success/10 text-success text-[10px] font-bold uppercase tracking-wider">Visible</span>
                      }
                    </td>
                    <td class="px-6 py-4 text-right">
                      <div class="flex items-center justify-end gap-2">
                        <button 
                          (click)="toggleVisibility(comment)"
                          class="p-1.5 rounded hover:bg-divider transition-colors"
                          [title]="comment.isHidden ? 'Approve/Show' : 'Hide'"
                        >
                          <span class="material-symbols-rounded text-[18px]" [class.text-success]="comment.isHidden" [class.text-warning]="!comment.isHidden">
                            {{ comment.isHidden ? 'visibility' : 'visibility_off' }}
                          </span>
                        </button>
                        <button 
                          (click)="deleteComment(comment)"
                          class="p-1.5 rounded hover:bg-error/20 hover:text-error transition-colors"
                          title="Delete"
                        >
                          <span class="material-symbols-rounded text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="border-t border-divider p-4 flex items-center justify-between">
            <p class="text-sm text-textSecondary">
              Page {{ currentPage() }} of {{ totalPages() }} ({{ totalCount() }} total)
            </p>
            <div class="flex gap-2">
              <button
                [disabled]="currentPage() === 1"
                (click)="changePage(currentPage() - 1)"
                class="px-3 py-1 bg-surface border border-divider rounded hover:bg-divider disabled:opacity-50 text-sm font-medium"
              >
                Prev
              </button>
              <button
                [disabled]="currentPage() === totalPages()"
                (click)="changePage(currentPage() + 1)"
                class="px-3 py-1 bg-surface border border-divider rounded hover:bg-divider disabled:opacity-50 text-sm font-medium"
              >
                Next
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminCommentsComponent implements OnInit {
  private adminService = inject(AdminService);

  comments = signal<Comment[]>([]);
  totalCount = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  
  searchQuery = signal('');
  filterVisibility = signal('all'); // 'all', 'visible', 'hidden'
  sortBy = signal('createdAt'); 
  
  selectedComments = signal<Set<string>>(new Set());
  isAllSelected = computed(() => {
    const currentComments = this.comments();
    return currentComments.length > 0 && currentComments.every(c => this.selectedComments().has(c._id));
  });

  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.loadComments();

    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage.set(1);
      this.loadComments();
    });
  }

  onSearchChange(query: string) {
    this.searchQuery.set(query);
    this.searchSubject.next(query);
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.loadComments();
  }

  loadComments() {
    this.isLoading.set(true);
    this.selectedComments.set(new Set()); // Reset selection on page change
    
    const params: any = {
      page: this.currentPage(),
      limit: 15,
      search: this.searchQuery() || undefined,
      sortBy: this.sortBy(),
    };

    if (this.filterVisibility() === 'hidden') params.isHidden = true;
    if (this.filterVisibility() === 'visible') params.isHidden = false;

    this.adminService.getComments(params).subscribe({
      next: (res) => {
        this.comments.set(res.data.comments);
        this.totalCount.set(res.data.totalCount);
        this.totalPages.set(res.data.totalPages);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    this.loadComments();
  }

  toggleSelectAll() {
    if (this.isAllSelected()) {
      this.selectedComments.set(new Set());
    } else {
      const allIds = this.comments().map(c => c._id);
      this.selectedComments.set(new Set(allIds));
    }
  }

  toggleSelect(commentId: string) {
    const current = new Set(this.selectedComments());
    if (current.has(commentId)) {
      current.delete(commentId);
    } else {
      current.add(commentId);
    }
    this.selectedComments.set(current);
  }

  // Actions
  toggleVisibility(comment: Comment) {
    if ((comment as any).isHidden) {
      this.adminService.approveComment(comment._id).subscribe(() => this.loadComments());
    } else {
      this.adminService.hideComment(comment._id).subscribe(() => this.loadComments());
    }
  }

  deleteComment(comment: Comment) {
    if (confirm('Permanently delete this comment?')) {
      this.adminService.deleteComment(comment._id).subscribe(() => this.loadComments());
    }
  }

  bulkDelete() {
    const selected = Array.from(this.selectedComments());
    if (selected.length === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selected.length} comments?`)) {
      // The backend actually expects commentIds in the body for bulk delete, but HttpClient delete 
      // doesn't natively support bodies well without a specific request config in the service.
      // Since I can't easily change the backend now, I will delete them sequentially for the UI
      // to keep it functional, or assume the service could handle it. Let's do sequentially to be safe.
      this.isLoading.set(true);
      let completed = 0;
      selected.forEach(id => {
        this.adminService.deleteComment(id).subscribe({
          next: () => {
            completed++;
            if (completed === selected.length) this.loadComments();
          },
          error: () => {
            completed++;
            if (completed === selected.length) this.loadComments();
          }
        });
      });
    }
  }
}
