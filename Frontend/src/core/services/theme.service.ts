import { computed, effect, Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly THEME_KEY = 'nexus-theme';

  private readonly themeSignal = signal<ThemeMode>('system');
  private readonly systemIsDark = signal<boolean>(false);
  readonly theme = this.themeSignal.asReadonly();

  readonly isDark = computed(() => {
    const theme = this.themeSignal();
    if (theme === 'system') {
      return this.systemIsDark();
    }
    return theme === 'dark';
  });

  constructor() {
    this.initSystemThemeListener();
    this.loadTheme();
    this.applyTheme();
  }

  private initSystemThemeListener(): void {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.systemIsDark.set(mediaQuery.matches);
    mediaQuery.addEventListener('change', (e) => {
      this.systemIsDark.set(e.matches);
    });
  }

  private loadTheme(): void {
    const stored = localStorage.getItem(this.THEME_KEY) as ThemeMode | null;
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      this.themeSignal.set(stored);
    }
  }

  private applyTheme(): void {
    effect(() => {
      const isDark = this.isDark();
      const html = document.documentElement;
      if (isDark) {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }
    });
  }

  setTheme(theme: ThemeMode): void {
    this.themeSignal.set(theme);
    localStorage.setItem(this.THEME_KEY, theme);
  }

  toggleTheme(): void {
    const current = this.themeSignal();
    const next: ThemeMode = current === 'dark' ? 'light' : current === 'light' ? 'dark' : 'dark';
    this.setTheme(next);
  }
}
