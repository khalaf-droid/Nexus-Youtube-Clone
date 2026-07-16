import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AuditLog } from '../services/admin.service';

@Component({
  selector: 'app-admin-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin-audit.component.html'
})
export class AdminAuditComponent implements OnInit {
  private adminService = inject(AdminService);

  logs = signal<AuditLog[]>([]);
  totalCount = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  
  filterAction = signal(''); 
  filterTargetType = signal(''); 
  
  selectedLog = signal<AuditLog | null>(null);

  ngOnInit() {
    this.loadLogs();
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.loadLogs();
  }

  loadLogs() {
    this.isLoading.set(true);
    
    const params: any = {
      page: this.currentPage(),
      limit: 20
    };

    if (this.filterAction()) params.action = this.filterAction();
    if (this.filterTargetType()) params.targetType = this.filterTargetType();

    this.adminService.getAuditLogs(params).subscribe({
      next: (res) => {
        this.logs.set(res.data.logs);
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
    this.loadLogs();
  }

  viewDetails(log: AuditLog) {
    this.selectedLog.set(log);
  }

  closeDetails() {
    this.selectedLog.set(null);
  }

  formatMetadata(metadata: any): string {
    try {
      return JSON.stringify(metadata, null, 2);
    } catch {
      return String(metadata);
    }
  }
}
