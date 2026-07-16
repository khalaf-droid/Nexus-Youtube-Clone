import { CommonModule, DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  type OnInit,
  signal,
} from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { ChartComponent } from '../../../shared/components/chart/chart.component';

import { type ChannelAnalytics } from '../../../core/models/channel.model';
import { ChannelService } from '../../../core/services/channel.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-studio-analytics',
  imports: [CommonModule, DecimalPipe, ChartComponent],
  standalone: true,
  template: `
    <div class="studio-analytics space-y-6">
      <div>
        <h1 class="text-xl font-bold text-on-surface">Channel Analytics</h1>
        <p class="text-sm text-on-surface-variant mt-1">
          Detailed view of your channel's performance statistics.
        </p>
      </div>

      @if (loading()) {
        <div class="bg-surface border border-divider rounded-global p-6 animate-pulse h-64"></div>
      } @else if (analytics()) {
        <!-- Main Stats Summary -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div class="bg-surface border border-divider rounded-global p-5 shadow-dark">
            <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
              >Total Views</span
            >
            <p class="text-3xl font-bold text-on-surface mt-2">
              {{ analytics()!.totalViews | number }}
            </p>
          </div>
          <div class="bg-surface border border-divider rounded-global p-5 shadow-dark">
            <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
              >Subscribers</span
            >
            <p class="text-3xl font-bold text-on-surface mt-2">
              {{ analytics()!.totalSubscribers | number }}
            </p>
          </div>
          <div class="bg-surface border border-divider rounded-global p-5 shadow-dark">
            <span class="text-xs font-semibold text-on-surface-variant uppercase tracking-wider"
              >Total Videos</span
            >
            <p class="text-3xl font-bold text-on-surface mt-2">
              {{ analytics()!.totalVideos | number }}
            </p>
          </div>
        </div>

        <!-- Chart.js Charts Row -->
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <!-- Views Chart -->
          <div class="bg-surface border border-divider rounded-global p-6 shadow-dark flex flex-col h-80">
            <h2 class="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span class="material-symbols-rounded text-accent">visibility</span>
              Views over time
            </h2>
            <div class="flex-1 w-full relative">
              @if (analytics()!.dailyStats?.length) {
                <app-chart [config]="viewsChartConfig()"></app-chart>
              } @else {
                <div class="w-full h-full flex items-center justify-center text-textSecondary text-sm">No data available</div>
              }
            </div>
          </div>

          <!-- Subscribers Chart -->
          <div class="bg-surface border border-divider rounded-global p-6 shadow-dark flex flex-col h-80">
            <h2 class="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span class="material-symbols-rounded text-primary">group</span>
              Subscribers over time
            </h2>
            <div class="flex-1 w-full relative">
              @if (analytics()!.dailyStats?.length) {
                <app-chart [config]="subsChartConfig()"></app-chart>
              } @else {
                <div class="w-full h-full flex items-center justify-center text-textSecondary text-sm">No data available</div>
              }
            </div>
          </div>

          <!-- Likes Chart -->
          <div class="bg-surface border border-divider rounded-global p-6 shadow-dark flex flex-col h-80">
            <h2 class="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span class="material-symbols-rounded text-success">thumb_up</span>
              Likes over time
            </h2>
            <div class="flex-1 w-full relative">
              @if (analytics()!.dailyStats?.length) {
                <app-chart [config]="likesChartConfig()"></app-chart>
              } @else {
                <div class="w-full h-full flex items-center justify-center text-textSecondary text-sm">No data available</div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioAnalyticsComponent implements OnInit {
  private readonly channelService = inject(ChannelService);
  private readonly toast = inject(ToastService);

  readonly analytics = signal<ChannelAnalytics | null>(null);
  readonly loading = signal(true);

  private readonly commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f1f1f',
        titleColor: '#fff',
        bodyColor: '#e5e7eb',
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        titleFont: { size: 13, weight: 'bold' as const }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { maxTicksLimit: 7 }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        beginAtZero: true,
        ticks: { precision: 0 }
      }
    },
    interaction: {
      mode: 'index' as const,
      intersect: false,
    }
  };

  readonly viewsChartConfig = computed<ChartConfiguration>(() => {
    const stats = this.analytics()?.dailyStats || [];
    return {
      type: 'line',
      data: {
        labels: stats.map(s => this.formatShortDate(s.date)),
        datasets: [{
          label: 'Views',
          data: stats.map(s => s.views),
          borderColor: '#00f2fe',
          backgroundColor: 'rgba(0, 242, 254, 0.15)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointBackgroundColor: '#00f2fe',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }]
      },
      options: this.commonOptions
    };
  });

  readonly subsChartConfig = computed<ChartConfiguration>(() => {
    const stats = this.analytics()?.dailyStats || [];
    return {
      type: 'bar',
      data: {
        labels: stats.map(s => this.formatShortDate(s.date)),
        datasets: [{
          label: 'Subscribers',
          data: stats.map(s => s.subscribersGained),
          backgroundColor: '#ff0050',
          borderRadius: 4,
          hoverBackgroundColor: '#ff4d85'
        }]
      },
      options: this.commonOptions
    };
  });

  readonly likesChartConfig = computed<ChartConfiguration>(() => {
    const stats = this.analytics()?.dailyStats || [];
    return {
      type: 'line',
      data: {
        labels: stats.map(s => this.formatShortDate(s.date)),
        datasets: [{
          label: 'Likes',
          data: stats.map(s => s.likes),
          borderColor: '#00e676',
          backgroundColor: 'rgba(0, 230, 118, 0.15)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointBackgroundColor: '#00e676',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }]
      },
      options: this.commonOptions
    };
  });

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.loading.set(true);
    this.channelService.getAnalyticsOverview().subscribe({
      next: (res) => {
        this.analytics.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error(err?.error?.message ?? 'Failed to load channel analytics details');
        this.loading.set(false);
      },
    });
  }

  formatShortDate(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
  }
}
