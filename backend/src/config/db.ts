import mysql from 'mysql2/promise';
import { env } from './env';

// Database connection pool
export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Test database connection
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('Database connected successfully');
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

// Query helper with proper typing
export async function query<T = any>(sql: string, values?: any[]): Promise<T[]> {
  const [rows] = await pool.execute(sql, values);
  return rows as T[];
}

// Single row query helper
export async function queryOne<T = any>(sql: string, values?: any[]): Promise<T | null> {
  const rows = await query<T>(sql, values);
  return rows.length > 0 ? rows[0] : null;
}

// Insert helper that returns the insertId
export async function insert(sql: string, values?: any[]): Promise<number> {
  const [result] = await pool.execute(sql, values);
  return (result as mysql.ResultSetHeader).insertId;
}

// Update/Delete helper that returns affected rows
export async function execute(sql: string, values?: any[]): Promise<number> {
  const [result] = await pool.execute(sql, values);
  return (result as mysql.ResultSetHeader).affectedRows;
}

// Transaction helper
export async function withTransaction<T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
