import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface EnvConfig {
  // Database
  db: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
  // JWT
  jwt: {
    accessSecret: string;
    refreshSecret: string;
    accessExpiry: string;
    refreshExpiry: string;
  };
  // CORS / Cookies
  cors: {
    origin: string;
  };
  cookie: {
    domain: string;
  };
  // Server
  server: {
    port: number;
    nodeEnv: string;
  };
  // Security
  security: {
    bcryptRounds: number;
  };
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Environment variable ${key} is required`);
  }
  return value;
}

function getEnvVarAsNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`Environment variable ${key} is required`);
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a number`);
  }
  return parsed;
}

export const env: EnvConfig = {
  db: {
    host: getEnvVar('DB_HOST'),
    port: getEnvVarAsNumber('DB_PORT', 3306),
    name: getEnvVar('DB_NAME'),
    user: getEnvVar('DB_USER'),
    password: getEnvVar('DB_PASSWORD'),
  },
  jwt: {
    accessSecret: getEnvVar('JWT_ACCESS_SECRET'),
    refreshSecret: getEnvVar('JWT_REFRESH_SECRET'),
    accessExpiry: getEnvVar('JWT_ACCESS_EXPIRY', '15m'),
    refreshExpiry: getEnvVar('JWT_REFRESH_EXPIRY', '30d'),
  },
  cors: {
    origin: getEnvVar('CORS_ORIGIN', 'http://localhost:3001'),
  },
  cookie: {
    domain: getEnvVar('COOKIE_DOMAIN', 'localhost'),
  },
  server: {
    port: getEnvVarAsNumber('PORT', 3000),
    nodeEnv: getEnvVar('NODE_ENV', 'development'),
  },
  security: {
    bcryptRounds: getEnvVarAsNumber('BCRYPT_ROUNDS', 12),
  },
};

export const isDevelopment = env.server.nodeEnv === 'development';
export const isProduction = env.server.nodeEnv === 'production';
