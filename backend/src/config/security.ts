import { CookieOptions } from 'express';
import type { CorsOptions } from 'cors';
import { env, isProduction } from './env';

// CORS configuration
export const corsOptions: CorsOptions = {
  origin: env.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Cookie configuration for refresh token
export const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'strict' : 'lax',
  domain: env.cookie.domain,
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
  path: '/',
};

// Cookie name for refresh token
export const REFRESH_COOKIE_NAME = 'refreshToken';

// Password hashing configuration
export const passwordConfig = {
  rounds: env.security.bcryptRounds,
};

// JWT configuration
export const jwtConfig = {
  access: {
    secret: env.jwt.accessSecret,
    expiresIn: env.jwt.accessExpiry,
  },
  refresh: {
    secret: env.jwt.refreshSecret,
    expiresIn: env.jwt.refreshExpiry,
  },
};
