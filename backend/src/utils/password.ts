import bcrypt from 'bcrypt';
import { passwordConfig } from '../config/security';

// Hash a password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, passwordConfig.rounds);
}

// Compare a password with its hash
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
