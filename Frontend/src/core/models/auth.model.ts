import { type User } from './user.model';

/**
 * DTO for User Login Request
 */
export interface LoginRequest {
  email?: string;
  username?: string;
  password?: string;
}

/**
 * DTO for User Registration Request (typically as FormData)
 */
export interface RegisterRequest {
  fullName: string;
  email: string;
  username: string;
  password?: string;
  avatar?: File;
  coverImage?: File;
}

/**
 * DTO for Refresh Token Request
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * DTO for Forgot Password Request
 */
export interface ForgotPasswordRequest {
  email: string;
}

/**
 * DTO for Reset Password Request
 */
export interface ResetPasswordRequest {
  password?: string;
}

/**
 * DTO for Change Password Request
 */
export interface ChangePasswordRequest {
  oldPassword?: string;
  newPassword?: string;
}

/**
 * Domain model representing an Active Auth Session
 */
export interface AuthSession {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  expiresAt: number | null; // epoch timestamp in ms
}

/**
 * Map API response containing User, access and refresh tokens to an AuthSession domain model.
 */
export function mapToAuthSession(
  user: User,
  accessToken: string,
  refreshToken: string,
): AuthSession {
  // Extract expiration if token contains JWT payload
  let expiresAt: number | null = null;
  try {
    const tokenParts = accessToken.split('.');
    if (tokenParts.length === 3) {
      const payload = JSON.parse(atob(tokenParts[1]));
      if (payload.exp) {
        expiresAt = payload.exp * 1000; // convert to ms
      }
    }
  } catch {
    // Fail-safe: default to 15 minutes from now if payload cannot be parsed
    expiresAt = Date.now() + 15 * 60 * 1000;
  }

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated: true,
    expiresAt,
  };
}
