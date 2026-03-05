import { Request, Response } from 'express';
import { pool } from '../../config/db';
import { asyncHandler } from '../../middleware/errorHandler';

// Basic health check
export const healthCheck = asyncHandler(async (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Detailed health check with database connectivity
export const detailedHealthCheck = asyncHandler(async (req: Request, res: Response) => {
  let dbStatus = 'ok';
  let dbError = null;
  
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
  } catch (error) {
    dbStatus = 'error';
    dbError = error instanceof Error ? error.message : 'Unknown error';
  }
  
  const overallStatus = dbStatus === 'ok' ? 'ok' : 'degraded';
  const statusCode = dbStatus === 'ok' ? 200 : 503;
  
  res.status(statusCode).json({
    status: overallStatus,
    timestamp: new Date().toISOString(),
    services: {
      api: 'ok',
      database: dbStatus,
      ...(dbError && { dbError }),
    },
  });
});
