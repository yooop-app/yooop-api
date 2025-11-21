import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { verifyToken } from '../lib/jwt';
import { CustomError } from '../utils/CustomError';
import { User } from '../models';
import { logJWTError } from '../utils/logger';

/**
 * Middleware to protect routes by verifying JWT token.
 * If the token is valid, it attaches the user to the request object.
 * If the token is invalid or expired, it returns an error.
 */
export const protect = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  // Helper function to log JWT errors with request context
  const logAuthError = (
    errorType: string,
    errorCode: number,
    errorMessage: string,
    userId?: string,
  ) => {
    logJWTError({
      errorType,
      errorMessage,
      errorCode,
      endpoint: req.path,
      method: req.method,
      userId,
      ip: req.ip || req.socket?.remoteAddress,
      userAgent: req.get('user-agent'),
    });
  };

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    logAuthError('AUTHORIZATION_TOKEN', 1, 'No authorization token was found');
    return next(new CustomError('AUTHORIZATION_TOKEN'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    const user = await User.findOne({ _id: decoded._id, isActive: true }).lean();

    if (!user) {
      logAuthError('USER_NOT_FOUND', 11, 'User not found', decoded._id);
      return next(new CustomError('USER_NOT_FOUND'));
    }

    // Attach user to request
    req.user = user;

    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      // Try to extract user ID from expired token for logging (decode without verification)
      let userId: string | undefined;
      try {
        const decoded = jwt.decode(token) as { _id: string } | null;
        if (decoded && decoded._id) {
          userId = decoded._id;
        }
      } catch {
        // Can't decode, that's okay
      }
      logAuthError('TOKEN_EXPIRED', 101, 'Token has expired', userId);
      return next(new CustomError('TOKEN_EXPIRED'));
    } else if (error.name === 'JsonWebTokenError') {
      logAuthError('JWT_MALFORMED', 102, 'Malformed JWT token');
      return next(new CustomError('JWT_MALFORMED'));
    } else if (error.name === 'USER_NOT_FOUND') {
      logAuthError('USER_NOT_FOUND', 11, 'User not found');
      return next(new CustomError('USER_NOT_FOUND'));
    } else {
      logAuthError('INVALID_TOKEN', 100, 'Invalid token');
      return next(new CustomError('INVALID_TOKEN'));
    }
  }
};
