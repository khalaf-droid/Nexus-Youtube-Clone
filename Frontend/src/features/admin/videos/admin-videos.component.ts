import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import type { Video } from '../../../core/models/video.model';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-admin-videos',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, DecimalPipe],
  templateUrl: './admin-videos.component.html'
})
export class AdminVideosComponent implements OnInit {
  private adminService = inject(AdminService);

  videos = signal<Video[]>([]);
  totalCount = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  
  searchQuery = signal('');
  filterPublished = signal('all'); // 'all', 'published', 'unpublished'
  filterFeatured = signal('all'); // 'all', 'featured', 'unfeatured'
  sortBy = signal('createdAt'); // 'createdAt', 'views', 'likes'
  
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.loadVideos();

    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage.set(1);
      this.loadVideos();
    });
  }

  onSearchChange(query: string) {
    this.searchQuery.set(query);
    this.searchSubject.next(query);
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.loadVideos();
  }

  loadVideos() {
    this.isLoading.set(true);
    
    const params: any = {
      page: this.currentPage(),
      limit: 15,
      search: this.searchQuery() || undefined,
      sortBy: this.sortBy(),
    };

    if (this.filterPublished() === 'published') params.isPublished = true;
    if (this.filterPublished() === 'unpublished') params.isPublished = false;
    
    if (this.filterFeatured() === 'featured') params.isFeatured = true;
    if (this.filterFeatured() === 'unfeatured') params.isFeatured = false;

    this.adminService.getVideos(params).subscribe({
      next: (res) => {
        this.videos.set(res.data.videos);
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
    this.loadVideos();
  }

  togglePrivate(video: Video) {
    if (video.isPublished) {
      if (confirm('Are you sure you want to force this video to private?')) {
        this.adminService.forcePrivate(video._id).subscribe(() => this.loadVideos());
      }
    } else {
      if (confirm('Are you sure you want to force this video to public?')) {
        this.adminService.forcePublic(video._id).subscribe(() => this.loadVideos());
      }
    }
  }

  deleteVideo(video: Video) {
    if (confirm('WARNING: This permanently deletes the video. Continue?')) {
      this.adminService.deleteVideo(video._id).subscribe(() => this.loadVideos());
    }
  }
}
