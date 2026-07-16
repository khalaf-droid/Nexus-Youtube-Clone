import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    // Mock matchMedia
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jasmine.createSpy('matchMedia').and.returnValue({
        matches: false,
        media: '',
        onchange: null,
        addListener: jasmine.createSpy(),
        removeListener: jasmine.createSpy(),
        addEventListener: jasmine.createSpy(),
        removeEventListener: jasmine.createSpy(),
        dispatchEvent: jasmine.createSpy(),
      }),
    });

    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with system theme if nothing in localStorage', () => {
    expect(service.theme()).toBe('system');
  });

  it('should load theme from localStorage if available', () => {
    localStorage.setItem('nexus-theme', 'dark');
    let newService!: ThemeService;
    TestBed.runInInjectionContext(() => {
      newService = new ThemeService();
    });
    expect(newService.theme()).toBe('dark');
  });

  it('should set theme correctly', () => {
    service.setTheme('light');
    expect(service.theme()).toBe('light');
    expect(localStorage.getItem('nexus-theme')).toBe('light');
  });

  it('should toggle theme from system to dark', () => {
    // Current is system, toggle should theoretically set to next (dark or light based on logic)
    // Logic: dark -> light -> dark -> dark (wait, the code says: current === 'dark' ? 'light' : current === 'light' ? 'dark' : 'dark')
    service.toggleTheme();
    expect(service.theme()).toBe('dark');
  });

  it('should toggle theme from dark to light', () => {
    service.setTheme('dark');
    service.toggleTheme();
    expect(service.theme()).toBe('light');
  });

  it('should compute isDark correctly for explicit dark theme', () => {
    service.setTheme('dark');
    expect(service.isDark()).toBeTrue();
  });

  it('should compute isDark correctly for explicit light theme', () => {
    service.setTheme('light');
    expect(service.isDark()).toBeFalse();
  });
});
