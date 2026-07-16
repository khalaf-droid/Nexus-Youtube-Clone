import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import type { User } from '../../../core/models/user.model';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin-users.component.html'
})
export class AdminUsersComponent implements OnInit {
  private adminService = inject(AdminService);

  users = signal<User[]>([]);
  totalCount = signal(0);
  currentPage = signal(1);
  totalPages = signal(1);
  isLoading = signal(true);
  
  // Filters
  searchQuery = signal('');
  filterRole = signal('all'); // 'all', 'admin', 'user'
  filterStatus = signal('all'); // 'all', 'active', 'suspended', 'banned'
  
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.loadUsers();

    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage.set(1);
      this.loadUsers();
    });
  }

  onSearchChange(query: string) {
    this.searchQuery.set(query);
    this.searchSubject.next(query);
  }

  onFilterChange() {
    this.currentPage.set(1);
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading.set(true);
    
    const params: any = {
      page: this.currentPage(),
      limit: 15,
      search: this.searchQuery() || undefined,
    };

    if (this.filterRole() === 'admin') params.isAdmin = true;
    if (this.filterRole() === 'user') params.isAdmin = false;
    
    if (this.filterStatus() === 'suspended') params.isSuspended = true;
    if (this.filterStatus() === 'banned') params.isBanned = true;
    if (this.filterStatus() === 'active') {
      params.isSuspended = false;
      params.isBanned = false;
    }

    this.adminService.getUsers(params).subscribe({
      next: (res) => {
        this.users.set(res.data.users);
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
    this.loadUsers();
  }

  // Actions
  toggleSuspend(user: User) {
    if ((user as any).isSuspended) {
      this.adminService.unsuspendUser(user._id).subscribe(() => this.loadUsers());
    } else {
      const reason = prompt('Reason for suspension:');
      if (reason !== null) {
        this.adminService.suspendUser(user._id, reason).subscribe(() => this.loadUsers());
      }
    }
  }

  toggleBan(user: User) {
    if ((user as any).isBanned) {
      this.adminService.unbanUser(user._id).subscribe(() => this.loadUsers());
    } else {
      const reason = prompt('Reason for permanent ban:');
      if (reason !== null) {
        this.adminService.banUser(user._id, reason).subscribe(() => this.loadUsers());
      }
    }
  }
}
