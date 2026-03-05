import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { queryOne, insert, execute } from '../../config/db';
import { hashPassword, comparePassword } from '../../utils/password';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt';
import { User, CreateUserInput, LoginInput, toUserResponse } from '../users/user.model';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: ReturnType<typeof toUserResponse>;
  accessToken: string;
}

// Hash a refresh token for storage
function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Register a new user
export async function register(input: CreateUserInput): Promise<AuthResponse & { refreshToken: string }> {
  // Check if email already exists
  const existingUser = await queryOne<User>('SELECT * FROM users WHERE email = ?', [input.email]);
  if (existingUser) {
    throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
  }

  // Hash password
  const passwordHash = await hashPassword(input.password);

  // Create user
  const userId = await insert(
    'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
    [input.email, passwordHash, input.name]
  );

  // Fetch created user
  const user = await queryOne<User>('SELECT * FROM users WHERE id = ?', [userId]);
  if (!user) {
    throw new Error('Failed to create user');
  }

  // Generate tokens
  const tokens = await generateAuthTokens(user);

  return {
    user: toUserResponse(user),
    ...tokens,
  };
}

// Login user
export async function login(input: LoginInput): Promise<AuthResponse & { refreshToken: string }> {
  // Find user by email
  const user = await queryOne<User>('SELECT * FROM users WHERE email = ?', [input.email]);
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  // Verify password
  const isValidPassword = await comparePassword(input.password, user.password_hash);
  if (!isValidPassword) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  // Generate tokens
  const tokens = await generateAuthTokens(user);

  return {
    user: toUserResponse(user),
    ...tokens,
  };
}

// Generate auth tokens and store refresh token
async function generateAuthTokens(user: User): Promise<AuthTokens> {
  // Generate access token
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
  });

  // Generate refresh token with unique ID
  const tokenId = uuidv4();
  const refreshToken = generateRefreshToken({
    userId: user.id,
    tokenId,
  });

  // Store refresh token hash in database
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days from now

  await insert(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [user.id, tokenHash, expiresAt]
  );

  return { accessToken, refreshToken };
}

// Refresh access token
export async function refreshAccessToken(refreshToken: string): Promise<AuthTokens> {
  const { verifyRefreshToken } = await import('../../utils/jwt');
  
  // Verify refresh token
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw Object.assign(new Error('Invalid refresh token'), { statusCode: 403 });
  }

  // Hash token to look up in database
  const tokenHash = hashToken(refreshToken);

  // Check if token exists and is valid
  const storedToken = await queryOne<{
    id: number;
    user_id: number;
    expires_at: Date;
    revoked_at: Date | null;
  }>(
    'SELECT id, user_id, expires_at, revoked_at FROM refresh_tokens WHERE user_id = ? AND token_hash = ?',
    [payload.userId, tokenHash]
  );

  if (!storedToken) {
    throw Object.assign(new Error('Refresh token not found'), { statusCode: 403 });
  }

  if (storedToken.revoked_at) {
    throw Object.assign(new Error('Refresh token has been revoked'), { statusCode: 403 });
  }

  if (new Date() > new Date(storedToken.expires_at)) {
    throw Object.assign(new Error('Refresh token has expired'), { statusCode: 403 });
  }

  // Get user
  const user = await queryOne<User>('SELECT * FROM users WHERE id = ?', [payload.userId]);
  if (!user) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }

  // Revoke old refresh token
  await execute(
    'UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = ?',
    [storedToken.id]
  );

  // Generate new tokens
  const tokens = await generateAuthTokens(user);

  return tokens;
}

// Logout user (revoke refresh token)
export async function logout(refreshToken: string): Promise<void> {
  const tokenHash = hashToken(refreshToken);
  
  await execute(
    'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ?',
    [tokenHash]
  );
}

// Logout from all devices (revoke all refresh tokens for user)
export async function logoutAll(userId: number): Promise<void> {
  await execute(
    'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL',
    [userId]
  );
}
