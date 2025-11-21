import fs from 'fs';
import path from 'path';

/**
 * Simple logging utility for tracking errors and important events
 */

export type LogLevel = 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: any;
}

// Configuration
const LOG_TO_FILE = process.env.LOG_TO_FILE === 'true';
const LOG_DIR = process.env.LOG_DIR || 'logs';
const LOG_FILE = {
  all: path.join(LOG_DIR, 'all.log'),
  errors: path.join(LOG_DIR, 'errors.log'),
  jwt: path.join(LOG_DIR, 'jwt-errors.log'),
};

// Create logs directory if logging to file is enabled
if (LOG_TO_FILE && !fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * Writes log to file (if enabled)
 */
const writeToFile = (logData: any, filename: string) => {
  if (!LOG_TO_FILE) return;

  try {
    const logLine = JSON.stringify(logData) + '\n';
    fs.appendFileSync(filename, logLine, 'utf8');
  } catch (error) {
    // If file writing fails, fall back to console only
    console.error('Failed to write to log file:', error);
  }
};

/**
 * Logs a message with context
 */
export const log = (level: LogLevel, message: string, context?: LogContext) => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    level,
    message,
    ...context,
  };

  // Write to file (if enabled)
  writeToFile(logData, LOG_FILE.all);
  if (level === 'error') {
    writeToFile(logData, LOG_FILE.errors);
  }

  // Always output to console
  // switch (level) {
  //   case 'error':
  //     break;
  //   case 'warn':
  //     break;
  //   case 'info':
  //   default:
  //     break;
  // }
};

/**
 * Logs JWT authentication errors with useful context
 */
export const logJWTError = (params: {
  errorType: string;
  errorMessage: string;
  errorCode: number;
  endpoint: string;
  method: string;
  userId?: string;
  ip?: string;
  userAgent?: string;
}) => {
  const logData = {
    errorType: params.errorType,
    errorMessage: params.errorMessage,
    errorCode: params.errorCode,
    endpoint: params.endpoint,
    method: params.method,
    userId: params.userId || 'unknown',
    ip: params.ip || 'unknown',
    userAgent: params.userAgent || 'unknown',
  };

  // Write JWT errors to dedicated file
  if (LOG_TO_FILE) {
    const timestamp = new Date().toISOString();
    writeToFile(
      { timestamp, level: 'warn', message: 'JWT Authentication Error', ...logData },
      LOG_FILE.jwt,
    );
  }

  log('warn', 'JWT Authentication Error', logData);
};

/**
 * Logs general errors
 */
export const logError = (error: Error, context?: LogContext) => {
  log('error', error.message, {
    name: error.name,
    stack: error.stack,
    ...context,
  });
};
