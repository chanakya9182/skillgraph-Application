import { Request, Response, NextFunction } from 'express';
import { isDatabaseConnected } from '../config/database';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('[Error Handler] Caught error:', err);

  // If database is not connected, return 503
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      success: false,
      message: 'Graph database is currently unavailable. Please try again later.'
    });
  }

  // Check for common neo4j connection errors
  if (
    err.code === 'ServiceUnavailable' || 
    err.code === 'SessionExpired' || 
    (err.message && err.message.includes('Could not perform operation'))
  ) {
    return res.status(503).json({
      success: false,
      message: 'Graph database is currently unavailable. Please try again later.'
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return res.status(statusCode).json({
    success: false,
    message
  });
};
