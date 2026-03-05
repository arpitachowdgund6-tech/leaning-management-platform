import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/security';

export interface AccessTokenPayload {
  userId: number;
  email: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  userId: number;
  tokenId: string;
  type: 'refresh';
}

// Generate access token
export function generateAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
  return jwt.sign(
    { ...payload, type: 'access' },
    jwtConfig.access.secret,
    { expiresIn: jwtConfig.access.expiresIn as jwt.SignOptions['expiresIn'] }
  );
}

// Generate refresh token
export function generateRefreshToken(payload: Omit<RefreshTokenPayload, 'type'>): string {
  return jwt.sign(
    { ...payload, type: 'refresh' },
    jwtConfig.refresh.secret,
    { expiresIn: jwtConfig.refresh.expiresIn as jwt.SignOptions['expiresIn'] }
  );
}

// Verify access token
export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, jwtConfig.access.secret) as AccessTokenPayload;
}

// Verify refresh token
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, jwtConfig.refresh.secret) as RefreshTokenPayload;
}

// Decode token without verification (for debugging)
export function decodeToken(token: string): any {
  return jwt.decode(token);
}
