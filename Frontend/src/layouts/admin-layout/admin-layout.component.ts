import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
})
export class AdminLayoutComponent {
  isSidebarOpen = signal(true);

  toggleSidebar() {
    this.isSidebarOpen.update((val) => !val);
  }

  adminLinks = [
    { path: '/admin', icon: 'dashboard', label: 'Dashboard', exact: true },
    { path: '/admin/users', icon: 'group', label: 'Users' },
    { path: '/admin/videos', icon: 'video_library', label: 'Videos' },
    { path: '/admin/comments', icon: 'forum', label: 'Comments' },
    { path: '/admin/reports', icon: 'flag', label: 'Reports' },
    { path: '/admin/analytics', icon: 'analytics', label: 'Analytics' },
    { path: '/admin/audit-logs', icon: 'history', label: 'Audit Logs' },
    { path: '/admin/system', icon: 'memory', label: 'System Health' },
    { path: '/admin/settings', icon: 'settings', label: 'Settings' },
  ];
}
