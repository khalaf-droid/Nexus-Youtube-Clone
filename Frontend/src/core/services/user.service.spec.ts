import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { type ApiResponse } from '../models/api.model';
import { type User } from '../models/user.model';

import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch current user', () => {
    const mockUser = { _id: '1', username: 'test' } as User;
    const mockResponse: ApiResponse<User> = {
      success: true,
      statusCode: 200,
      data: mockUser,
      message: 'OK',
    };

    service.getCurrentUser().subscribe((res) => {
      expect(res.data).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/current-user`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch channel by username', () => {
    const mockUser = { _id: '1', username: 'testChannel' } as User;
    const mockResponse: ApiResponse<User> = {
      success: true,
      statusCode: 200,
      data: mockUser,
      message: 'OK',
    };

    service.getChannelByUsername('testChannel').subscribe((res) => {
      expect(res.data).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/c/testChannel`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should update account details', () => {
    const updateData = { fullName: 'New Name' };
    const mockUser = { _id: '1', fullName: 'New Name' } as User;
    const mockResponse: ApiResponse<User> = {
      success: true,
      statusCode: 200,
      data: mockUser,
      message: 'OK',
    };

    service.updateAccount(updateData).subscribe((res) => {
      expect(res.data).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/users/update-account`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(updateData);
    req.flush(mockResponse);
  });
});
