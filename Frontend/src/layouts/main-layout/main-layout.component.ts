import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarService } from '../../core/services/sidebar.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { ToastContainerComponent } from '../../shared/components/toast/toast.component';

import { MainSidebarComponent } from './main-sidebar/main-sidebar.component';

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    MainSidebarComponent,
    AppHeaderComponent,
    ToastContainerComponent,
    NgClass,
  ],
  standalone: true,
  template: `
    <!-- Fixed header -->
    <app-header />

    <!-- Body: sidebar + content -->
    <div class="flex min-h-screen pt-16">
      <!-- Sidebar -->
      <app-main-sidebar />

      <!-- Main content shifts right based on sidebar state -->
      <main
        class="flex-1 min-h-[calc(100vh-64px)] transition-all duration-200 overflow-y-auto"
        [ngClass]="sidebarService.collapsed() ? 'md:ml-16' : 'md:ml-60'"
      >
        <router-outlet />
      </main>
    </div>

    <!-- Global Toast Container -->
    <app-toast />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  protected readonly sidebarService = inject(SidebarService);
}
