import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import type { Report } from '../services/admin.service';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin-reports.component.html'
})
export class AdminReportsComponent implements OnInit {
  private adminService = inject(AdminService);

  reports = signal<Report[]>([]);
  totalCount = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  
  summary = signal({ pending: 0, resolved: 0, dismissed: 0 });

  activeTab = signal<'video' | 'comment' | 'channel'>('video');
  filterStatus = signal('pending'); // 'all', 'pending', 'resolved', 'dismissed'
  
  ngOnInit() {
    this.loadReports();
  }

  setTab(tab: 'video' | 'comment' | 'channel') {
    this.activeTab.set(tab);
    this.currentPage.set(1);
    this.loadReports();
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.loadReports();
  }

  loadReports() {
    this.isLoading.set(true);
    
    const params: any = {
      page: this.currentPage(),
      limit: 15,
      type: this.activeTab()
    };

    if (this.filterStatus() !== 'all') {
      params.status = this.filterStatus();
    }

    this.adminService.getReports(params).subscribe({
      next: (res) => {
        this.reports.set(res.data.reports);
        this.totalCount.set(res.data.totalCount);
        this.totalPages.set(res.data.totalPages);
        this.summary.set(res.data.summary);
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
    this.loadReports();
  }

  resolveReport(report: Report) {
    const notes = prompt('Admin Notes (optional):') || '';
    this.adminService.resolveReport(report._id, notes).subscribe(() => this.loadReports());
  }

  dismissReport(report: Report) {
    const notes = prompt('Reason for dismissal (optional):') || '';
    this.adminService.dismissReport(report._id, notes).subscribe(() => this.loadReports());
  }

  deleteTarget(report: Report) {
    if (confirm('Are you sure you want to delete the reported content?')) {
      if (report.type === 'video' && report.video) {
        this.adminService.deleteVideo(report.video).subscribe(() => {
          this.adminService.resolveReport(report._id, 'Content deleted').subscribe(() => this.loadReports());
        });
      } else if (report.type === 'comment' && report.comment) {
        this.adminService.deleteComment(report.comment).subscribe(() => {
          this.adminService.resolveReport(report._id, 'Comment deleted').subscribe(() => this.loadReports());
        });
      }
    }
  }

  banUser(userId: string, reportId: string) {
    const reason = prompt('Reason for permanent ban:');
    if (reason !== null) {
      this.adminService.banUser(userId, reason).subscribe(() => {
        this.adminService.resolveReport(reportId, 'User banned').subscribe(() => this.loadReports());
      });
    }
  }
}
