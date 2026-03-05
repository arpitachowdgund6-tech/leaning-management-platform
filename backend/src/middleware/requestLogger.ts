import { Request, Response, NextFunction } from 'express';
import { isDevelopment } from '../config/env';

// Simple request logger middleware
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.url;
    const status = res.statusCode;
    
    // Color codes for console
    const statusColor = status >= 500 ? '\x1b[31m' : // red
                       status >= 400 ? '\x1b[33m' : // yellow
                       status >= 300 ? '\x1b[36m' : // cyan
                       '\x1b[32m'; // green
    const resetColor = '\x1b[0m';
    
    if (isDevelopment) {
      console.log(
        `[${timestamp}] ${method} ${url} ${statusColor}${status}${resetColor} - ${duration}ms`
      );
    }
  });
  
  next();
}
