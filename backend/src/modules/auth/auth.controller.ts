import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import * as authService from './auth.service';
import { refreshCookieOptions, REFRESH_COOKIE_NAME } from '../../config/security';
import { asyncHandler, ApiError } from '../../middleware/errorHandler';

// Helper to set refresh token cookie
function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE_NAME, token, refreshCookieOptions);
}

// Helper to clear refresh token cookie
function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...refreshCookieOptions,
    maxAge: undefined,
  });
}

// Register new user
export const register = asyncHandler(async (req: Request, res: Response) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
    return;
  }

  const { email, password, name } = req.body;
  
  const result = await authService.register({ email, password, name });
  
  // Set refresh token as HTTP-only cookie
  setRefreshCookie(res, result.refreshToken);
  
  res.status(201).json({
    user: result.user,
    accessToken: result.accessToken,
  });
});

// Login user
export const login = asyncHandler(async (req: Request, res: Response) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
    return;
  }

  const { email, password } = req.body;
  
  const result = await authService.login({ email, password });
  
  // Set refresh token as HTTP-only cookie
  setRefreshCookie(res, result.refreshToken);
  
  res.json({
    user: result.user,
    accessToken: result.accessToken,
  });
});

// Refresh access token
export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
  
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }
  
  const tokens = await authService.refreshAccessToken(refreshToken);
  
  // Set new refresh token as HTTP-only cookie
  setRefreshCookie(res, tokens.refreshToken);
  
  res.json({
    accessToken: tokens.accessToken,
  });
});

// Logout user
export const logout = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
  
  if (refreshToken) {
    await authService.logout(refreshToken);
  }
  
  // Clear refresh token cookie
  clearRefreshCookie(res);
  
  res.json({ message: 'Logged out successfully' });
});

// Get current user
export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  
  const { password_hash, ...userWithoutPassword } = req.user;
  res.json({ user: userWithoutPassword });
});
