import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { forkJoin } from 'rxjs';
import { ChartComponent } from '../../../shared/components/chart/chart.component';
import { ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe, ChartComponent],
  templateUrl: './admin-analytics.component.html'
})
export class AdminAnalyticsComponent implements OnInit {
  private adminService = inject(AdminService);

  isLoading = signal(true);
  
  growthDays = signal(30);
  
  growthData = signal<{ userGrowth: any[], videoGrowth: any[] }>({ userGrowth: [], videoGrowth: [] });
  topCreators = signal<any[]>([]);
  mostViewed = signal<any[]>([]);
  categories = signal<any[]>([]);

  // Chart Configurations
  userChartConfig = computed<ChartConfiguration>(() => {
    const data = this.growthData().userGrowth;
    const labels = data.map(d => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(d.date)));
    const counts = data.map(d => d.count);

    return {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Registrations',
          data: counts,
          borderColor: '#ff0050', // Primary color
          backgroundColor: 'rgba(255, 0, 80, 0.15)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ff0050',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }]
      },
      options: {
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
      }
    };
  });

  videoChartConfig = computed<ChartConfiguration>(() => {
    const data = this.growthData().videoGrowth;
    const labels = data.map(d => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(d.date)));
    const counts = data.map(d => d.count);

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Uploads',
          data: counts,
          backgroundColor: '#00f2fe', // Accent color
          borderRadius: 4,
          hoverBackgroundColor: '#4facfe'
        }]
      },
      options: {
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
      }
    };
  });

  maxCategoryCount = computed(() => {
    const cats = this.categories();
    if (!cats.length) return 0;
    return Math.max(...cats.map(d => d.count));
  });

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.isLoading.set(true);

    forkJoin({
      growth: this.adminService.getGrowthData(this.growthDays()),
      creators: this.adminService.getTopCreators(5),
      videos: this.adminService.getMostViewedVideos(5),
      categories: this.adminService.getCategoryStats()
    }).subscribe({
      next: (res: any) => {
        this.growthData.set({
          userGrowth: res.growth.data.userGrowth,
          videoGrowth: res.growth.data.videoGrowth
        });
        
        this.topCreators.set(res.creators.data);
        this.mostViewed.set(res.videos.data);
        this.categories.set(res.categories.data);

        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  onDaysChange() {
    this.isLoading.set(true);
    this.adminService.getGrowthData(this.growthDays()).subscribe(res => {
      this.growthData.set({
        userGrowth: res.data.userGrowth,
        videoGrowth: res.data.videoGrowth
      });
      this.isLoading.set(false);
    });
  }
}
