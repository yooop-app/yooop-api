import { NextFunction, Request, Response } from 'express';
import { CustomError } from '../utils/CustomError';
import { logError, logJWTError } from '../utils/logger';

export const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof CustomError) {
    return res.status(err.status).json({
      errorCode: err.errorCode,
      message: err.message,
      timestamp: err.timestamp,
    });
  }

  // Additional custom handling for JWT errors
  if (err.message === 'invalid token') {
    logJWTError({
      errorType: 'INVALID_TOKEN',
      errorMessage: 'Invalid token',
      errorCode: 100,
      endpoint: req.path,
      method: req.method,
      ip: req.ip || req.socket?.remoteAddress,
      userAgent: req.get('user-agent'),
    });
    return res.status(401).json({
      errorCode: 100,
      message: 'Invalid token',
      timestamp: new Date().toISOString(),
    });
  } else if (err.message === 'jwt expired') {
    logJWTError({
      errorType: 'TOKEN_EXPIRED',
      errorMessage: 'Token has expired',
      errorCode: 101,
      endpoint: req.path,
      method: req.method,
      ip: req.ip || req.socket?.remoteAddress,
      userAgent: req.get('user-agent'),
    });
    return res.status(401).json({
      errorCode: 101,
      message: 'Token has expired',
      timestamp: new Date().toISOString(),
    });
  } else if (err.message === 'jwt malformed') {
    logJWTError({
      errorType: 'JWT_MALFORMED',
      errorMessage: 'Malformed JWT token',
      errorCode: 102,
      endpoint: req.path,
      method: req.method,
      ip: req.ip || req.socket?.remoteAddress,
      userAgent: req.get('user-agent'),
    });
    return res.status(401).json({
      errorCode: 102,
      message: 'Malformed JWT token',
      timestamp: new Date().toISOString(),
    });
  }

  // Log unexpected errors
  logError(err, {
    endpoint: req.path,
    method: req.method,
    ip: req.ip || req.socket?.remoteAddress,
    userAgent: req.get('user-agent'),
  });

  return res.status(500).json({
    errorCode: 0,
    stack: err.stack,
    message: 'Internal server error',
    timestamp: new Date().toISOString(),
  });
};
