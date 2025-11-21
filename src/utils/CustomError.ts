import { ERROR_CONSTANTS, ErrorKey } from '../constants/errorConstants';

export class CustomError extends Error {
  public status: number;
  public errorCode: number;
  public timestamp: string;

  constructor(errorName: ErrorKey, customMessage = '') {
    const error = ERROR_CONSTANTS[errorName];

    super(customMessage || error.defaultMessage);
    this.name = error.name;
    this.status = error.status;
    this.errorCode = error.errorCode;
    this.message = customMessage || error.defaultMessage;
    this.timestamp = new Date().toISOString();

    Error.captureStackTrace(this, this.constructor);
  }
}
