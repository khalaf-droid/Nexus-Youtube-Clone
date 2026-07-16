import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type LoginResponse } from '../models/user.model';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login correctly and set signals', () => {
    const loginData = { email: 'test@test.com', password: 'password123' };
    const mockAuthResponse: LoginResponse = {
      user: { _id: '1', username: 'testuser' } as any,
      accessToken: 'token123',
      refreshToken: 'refresh123',
    };
    const mockResponse: ApiResponse<LoginResponse> = {
      success: true,
      statusCode: 200,
      data: mockAuthResponse,
      message: 'OK',
    };

    service.login(loginData).subscribe((user) => {
      expect(user).toEqual(mockAuthResponse.user);
      expect(service.currentUser()).toEqual(mockAuthResponse.user);
      expect(service.isAuthenticated()).toBeTrue();
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(loginData);
    req.flush(mockResponse);
  });

  it('should clear signals on logout', () => {
    const mockResponse: ApiResponse<object> = {
      success: true,
      statusCode: 200,
      data: {},
      message: 'OK',
    };

    // First manually set current user to pretend we are logged in
    service.updateUser({ _id: '1', username: 'test' } as any);
    expect(service.isAuthenticated()).toBeTrue();

    service.logout().subscribe(() => {
      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBeFalse();
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/logout`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });
});
