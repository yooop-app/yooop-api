import { NextFunction, Request, Response } from 'express';
import { errorHandler } from '../../middlewares/errorHandler';
import { CustomError } from '../../utils/CustomError';

describe('Error Handler Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let statusMock: jest.Mock;
  let jsonMock: jest.Mock;

  beforeEach(() => {
    mockRequest = {
      path: '/test',
      method: 'GET',
      ip: '127.0.0.1',
      get: jest.fn().mockReturnValue('test-user-agent'),
    };
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockResponse = {
      status: statusMock,
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('CustomError Handling', () => {
    it('should handle CustomError with correct status and response format', () => {
      const customError = new CustomError('NOT_FOUND', 'User not found');

      errorHandler(customError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 4,
        message: 'User not found',
        timestamp: expect.any(String),
      });
    });

    it('should handle AUTHORIZATION_TOKEN error', () => {
      const customError = new CustomError('AUTHORIZATION_TOKEN');

      errorHandler(customError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 1,
        message: 'No authorization token was found',
        timestamp: expect.any(String),
      });
    });

    it('should handle FORBIDDEN error', () => {
      const customError = new CustomError('FORBIDDEN', 'You do not have permission');

      errorHandler(customError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 5,
        message: 'You do not have permission',
        timestamp: expect.any(String),
      });
    });

    it('should handle BAD_REQUEST error', () => {
      const customError = new CustomError('BAD_REQUEST', 'Invalid request data');

      errorHandler(customError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 8,
        message: 'Invalid request data',
        timestamp: expect.any(String),
      });
    });
  });

  describe('JWT Token Error Handling', () => {
    it('should handle "invalid token" error with correct error code 100', () => {
      const jwtError = new Error('invalid token');

      errorHandler(jwtError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 100,
        message: 'Invalid token',
        timestamp: expect.any(String),
      });
    });

    it('should handle "jwt expired" error with correct error code 101', () => {
      const jwtError = new Error('jwt expired');

      errorHandler(jwtError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 101,
        message: 'Token has expired',
        timestamp: expect.any(String),
      });
    });

    it('should handle "jwt malformed" error with correct error code 102', () => {
      const jwtError = new Error('jwt malformed');

      errorHandler(jwtError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 102,
        message: 'Malformed JWT token',
        timestamp: expect.any(String),
      });
    });
  });

  describe('Generic Error Handling', () => {
    it('should include stack trace in generic error response', () => {
      const genericError = new Error('Database connection failed');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      errorHandler(genericError, mockRequest as Request, mockResponse as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          stack: expect.stringContaining('Database connection failed'),
        }),
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Error Response Format Validation', () => {
    it('should always include errorCode in response', () => {
      const error = new CustomError('NOT_ACCEPTABLE');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          errorCode: expect.any(Number),
        }),
      );
    });

    it('should always include message in response', () => {
      const error = new CustomError('CONFLICT');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.any(String),
        }),
      );
    });

    it('should always include timestamp in response', () => {
      const error = new CustomError('EMAIL_ALREADY_IN_USE');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          timestamp: expect.any(String),
        }),
      );
    });
  });

  describe('Multiple Error Scenarios', () => {
    it('should handle INVALID_CREDENTIALS error', () => {
      const error = new CustomError('INVALID_CREDENTIALS');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 6,
        message: 'Invalid credentials',
        timestamp: expect.any(String),
      });
    });

    it('should handle USER_NOT_FOUND error', () => {
      const error = new CustomError('USER_NOT_FOUND');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 11,
        message: 'User not found',
        timestamp: expect.any(String),
      });
    });

    it('should handle UPLOAD_FAILED error', () => {
      const error = new CustomError('UPLOAD_FAILED', 'S3 upload failed');

      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        errorCode: 9,
        message: 'S3 upload failed',
        timestamp: expect.any(String),
      });
    });
  });
});
