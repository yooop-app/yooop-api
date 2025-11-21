// src/validators/authValidator.ts
import Joi from 'joi';
import { NextFunction, Request, Response } from 'express';
import { CustomError } from '../utils/CustomError';

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

const resetPasswordBodySchema = Joi.object({
  newPassword: Joi.string().min(6).max(128).required(),
});

const resetPasswordParamsSchema = Joi.object({
  resetToken: Joi.string().required(),
});

const forgotPasswordBodySchema = Joi.object({
  email: Joi.string().email().required(),
});

/**
 * Middleware to validate registration request data
 * @param req
 * @param res
 * @param next
 */
export function validateRegister(req: Request, res: Response, next: NextFunction) {
  const { error } = registerSchema.validate(req.body);
  if (error) {
    const message =
      error.details && error.details.length > 0 ? error.details[0].message : 'Validation error';
    throw new CustomError('NOT_ACCEPTABLE', message);
  }
  next();
}

/**
 * Middleware to validate login request data
 * @param req
 * @param res
 * @param next
 */
export function validateLogin(req: Request, res: Response, next: NextFunction) {
  const { error } = loginSchema.validate(req.body);
  if (error) {
    const message =
      Array.isArray(error.details) && error.details.length > 0
        ? error.details[0].message
        : 'Validation error';
    throw new CustomError('NOT_ACCEPTABLE', message);
  }
  next();
}

/**
 * Middleware to validate forgot password request data
 * @param req
 * @param res
 * @param next
 */
export function validateForgotPassword(req: Request, res: Response, next: NextFunction) {
  const { error: bodyError } = forgotPasswordBodySchema.validate(req.body);
  if (bodyError) {
    const message =
      bodyError.details && bodyError.details.length > 0
        ? bodyError.details[0].message
        : 'Validation error';
    throw new CustomError('NOT_ACCEPTABLE', message);
  }
  next();
}

/**
 * Middleware to validate reset password request data
 * @param req
 * @param res
 * @param next
 */
export function validateResetPassword(req: Request, res: Response, next: NextFunction) {
  const { error: bodyError } = resetPasswordBodySchema.validate(req.body);
  const { error: paramsError } = resetPasswordParamsSchema.validate(req.params);
  if (bodyError || paramsError) {
    const message =
      (bodyError && bodyError.details.length > 0 ? bodyError.details[0].message : '') ||
      (paramsError && paramsError.details.length > 0
        ? paramsError.details[0].message
        : 'Invalid request data');
    throw new CustomError('NOT_ACCEPTABLE', message);
  }
  next();
}

/**
 * Middleware to validate change password request data
 * @param req
 * @param res
 * @param next
 */
export function validateChangePassword(req: Request, res: Response, next: NextFunction) {
  const schema = Joi.object({
    oldPassword: Joi.string().min(6).max(128).required(),
    newPassword: Joi.string().min(6).max(128).required(),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    const message =
      error.details && error.details.length > 0 ? error.details[0].message : 'Validation error';
    throw new CustomError('NOT_ACCEPTABLE', message);
  }
  next();
}

/**
 * Middleware to validate account activation request data
 * @param req
 * @param res
 * @param next
 */
export function validateActivateAccount(req: Request, res: Response, next: NextFunction) {
  const schema = Joi.object({
    activationToken: Joi.string().required(),
  });

  const { error } = schema.validate(req.params);
  if (error) {
    const message =
      error.details && error.details.length > 0 ? error.details[0].message : 'Validation error';
    throw new CustomError('NOT_ACCEPTABLE', message);
  }
  next();
}
