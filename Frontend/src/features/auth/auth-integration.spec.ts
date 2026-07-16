import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { environment } from '../../environments/environment';

import { LoginComponent } from './login/login.component';

describe('Authentication & Navigation Integration', () => {
  let httpMock: HttpTestingController;
  let router: Router;
  let authService: AuthService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
        ToastService,
        AuthService,
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should redirect unauthenticated users to login when accessing protected routes', async () => {
    const harness = await RouterTestingHarness.create();

    // Attempt to navigate to a protected route
    await harness.navigateByUrl('/feed/history');

    // The auth guard should catch this and redirect to /login
    expect(router.url).toContain('/login');
  });

  it('should complete full login flow, update signals, and navigate to home', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/login');
    const component = harness.routeDebugElement!.query(By.directive(LoginComponent))
      .componentInstance as LoginComponent;

    // Simulate user input
    component.loginForm.patchValue({
      identifier: 'test@nexus.com',
      password: 'securepassword',
    });

    // Trigger form submission
    component.onSubmit();

    // Intercept the HTTP call
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/login`);
    expect(req.request.method).toBe('POST');

    // Provide a mocked valid response
    req.flush({
      success: true,
      statusCode: 200,
      data: {
        user: { _id: '123', username: 'nexus_user', email: 'test@nexus.com' },
        accessToken: 'mock-access',
        refreshToken: 'mock-refresh',
      },
      message: 'Logged in successfully',
    });

    // We need to wait for navigation to complete
    await harness.fixture.whenStable();

    // Verify Signals State updated correctly
    expect(authService.isAuthenticated()).toBeTrue();
    expect(authService.currentUser()?.username).toBe('nexus_user');

    // Verify localStorage has tokens
    expect(localStorage.getItem('nexus_access_token')).toBe('mock-access');

    // Verify Navigation updated
    expect(router.url).toBe('/');
  });

  it('should handle API errors and show toast gracefully without navigating', async () => {
    const toastSpy = spyOn(TestBed.inject(ToastService), 'error');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/login');
    const component = harness.routeDebugElement!.query(By.directive(LoginComponent))
      .componentInstance as LoginComponent;

    component.loginForm.patchValue({
      identifier: 'wrong@nexus.com',
      password: 'wrong',
    });
    component.onSubmit();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/login`);
    req.flush(
      {
        success: false,
        statusCode: 401,
        message: 'Invalid credentials',
      },
      { status: 401, statusText: 'Unauthorized' },
    );

    // Verify signals show error/not authenticated
    expect(authService.isAuthenticated()).toBeFalse();
    expect(toastSpy).toHaveBeenCalled();

    // Verify we stayed on the login page
    expect(router.url).toBe('/login');
  });
});
