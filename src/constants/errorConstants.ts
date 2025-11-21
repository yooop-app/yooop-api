export const ERROR_CONSTANTS = {
  AUTHORIZATION_TOKEN: {
    name: 'AUTHORIZATION_TOKEN',
    defaultMessage: 'No authorization token was found',
    status: 401,
    errorCode: 1,
  },
  MISSING_PARAMETERS: {
    name: 'MISSING_PARAMETERS',
    defaultMessage: 'Missing parameters',
    status: 400,
    errorCode: 2,
  },
  NOT_ACCEPTABLE: {
    name: 'NOT_ACCEPTABLE',
    defaultMessage: 'Not acceptable',
    status: 406,
    errorCode: 3,
  },
  NOT_FOUND: {
    name: 'NOT_FOUND',
    defaultMessage: 'Not Found',
    status: 404,
    errorCode: 4,
  },
  FORBIDDEN: {
    name: 'FORBIDDEN',
    defaultMessage: 'Insufficient privileges',
    status: 403,
    errorCode: 5,
  },
  INVALID_CREDENTIALS: {
    name: 'INVALID_CREDENTIALS',
    defaultMessage: 'Invalid credentials',
    status: 401,
    errorCode: 6,
  },
  EMAIL_ALREADY_IN_USE: {
    name: 'EMAIL_ALREADY_IN_USE',
    defaultMessage: 'Email already in use',
    status: 400,
    errorCode: 7,
  },
  BAD_REQUEST: {
    name: 'BAD_REQUEST',
    defaultMessage: 'Bad request',
    status: 400,
    errorCode: 8,
  },
  UPLOAD_FAILED: {
    name: 'UPLOAD_FAILED',
    defaultMessage: 'File upload failed',
    status: 500,
    errorCode: 9,
  },
  CONFLICT: {
    name: 'CONFLICT',
    defaultMessage: 'Conflict',
    status: 409,
    errorCode: 10,
  },
  USER_NOT_FOUND: {
    name: 'USER_NOT_FOUND',
    defaultMessage: 'User not found',
    status: 401,
    errorCode: 11,
  },
  INVALID_TOKEN: {
    name: 'INVALID_TOKEN',
    defaultMessage: 'Invalid token',
    status: 401,
    errorCode: 100,
  },
  TOKEN_EXPIRED: {
    name: 'TOKEN_EXPIRED',
    defaultMessage: 'Token has expired',
    status: 401,
    errorCode: 101,
  },
  JWT_MALFORMED: {
    name: 'JWT_MALFORMED',
    defaultMessage: 'Malformed JWT token',
    status: 401,
    errorCode: 102,
  },
} as const;

export type ErrorKey = keyof typeof ERROR_CONSTANTS;
