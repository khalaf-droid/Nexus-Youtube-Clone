import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { AdminService, SystemHealth } from '../services/admin.service';

@Component({
  selector: 'app-admin-system',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  templateUrl: './admin-system.component.html'
})
export class AdminSystemComponent implements OnInit {
  private adminService = inject(AdminService);

  health = signal<SystemHealth | null>(null);
  isLoading = signal(true);
  error = signal<string | null>(null);

  ngOnInit() {
    this.loadHealth();
  }

  loadHealth() {
    this.isLoading.set(true);
    this.error.set(null);
    this.adminService.getSystemHealth().subscribe({
      next: (res) => {
        this.health.set(res.data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to connect to the backend system health endpoint.');
        this.isLoading.set(false);
      }
    });
  }

  bytesToMB(bytes: number): number {
    return bytes / (1024 * 1024);
  }

  bytesToGB(bytes: number): number {
    return bytes / (1024 * 1024 * 1024);
  }
}
