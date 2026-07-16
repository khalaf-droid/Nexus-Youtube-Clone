import { Routes } from '@angular/router';
import { AdminLayoutComponent } from '../../layouts/admin-layout/admin-layout.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./dashboard/admin-dashboard.component').then(c => c.AdminDashboardComponent),
        title: 'Admin Dashboard | Nexus'
      },
      {
        path: 'users',
        loadComponent: () => import('./users/admin-users.component').then(c => c.AdminUsersComponent),
        title: 'Manage Users | Nexus Admin'
      },
      {
        path: 'videos',
        loadComponent: () => import('./videos/admin-videos.component').then(c => c.AdminVideosComponent),
        title: 'Manage Videos | Nexus Admin'
      },
      {
        path: 'comments',
        loadComponent: () => import('./comments/admin-comments.component').then(c => c.AdminCommentsComponent),
        title: 'Moderate Comments | Nexus Admin'
      },
      {
        path: 'reports',
        loadComponent: () => import('./reports/admin-reports.component').then(c => c.AdminReportsComponent),
        title: 'Reports | Nexus Admin'
      },
      {
        path: 'analytics',
        loadComponent: () => import('./analytics/admin-analytics.component').then(c => c.AdminAnalyticsComponent),
        title: 'Platform Analytics | Nexus Admin'
      },
      {
        path: 'audit-logs',
        loadComponent: () => import('./audit/admin-audit.component').then(c => c.AdminAuditComponent),
        title: 'Audit Logs | Nexus Admin'
      },
      {
        path: 'system',
        loadComponent: () => import('./system/admin-system.component').then(c => c.AdminSystemComponent),
        title: 'System Health | Nexus Admin'
      },
      {
        path: 'settings',
        loadComponent: () => import('./settings/admin-settings.component').then(c => c.AdminSettingsComponent),
        title: 'Platform Settings | Nexus Admin'
      }
    ]
  }
];
