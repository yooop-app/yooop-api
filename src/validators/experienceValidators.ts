import Joi from 'joi';
import { NextFunction, Request, Response } from 'express';
import { CustomError } from '../utils/CustomError';
import { Types } from 'mongoose';

export const createExperienceSchema = Joi.object({
  title: Joi.string().required(),
  locationName: Joi.string().required(),
  companyName: Joi.string().required(),
  currentWorkplace: Joi.boolean().optional(),
  startDate: Joi.date().required(),
  endDate: Joi.date().optional().allow(null),
});

export const updateExperienceSchema = Joi.object({
  title: Joi.string().optional(),
  locationName: Joi.string().optional(),
  companyName: Joi.string().optional(),
  currentWorkplace: Joi.boolean().optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional().allow(null),
});

/**
 * Middleware to validate parameters for getting a post by ID.
 * @param req
 * @param res
 * @param next
 */
export function validateExperienceId(req: Request, res: Response, next: NextFunction) {
  const schema = Joi.object({
    experienceId: Joi.string().required(),
  });

  const { error } = schema.validate(req.params);

  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', 'Experience ID is required and must be a string');
  }

  const { experienceId } = req.params;

  if (!Types.ObjectId.isValid(experienceId)) {
    throw new CustomError('NOT_ACCEPTABLE', 'Invalid experience ID format');
  }

  next();
}

/**
 * Middleware to validate the request body for creating an experience.
 * @param req
 * @param res
 * @param next
 */
export function validateCreateExperience(req: Request, res: Response, next: NextFunction) {
  if (Object.keys(req.body).length === 0) {
    throw new CustomError('BAD_REQUEST', 'Request body cannot be empty');
  }

  const { error } = createExperienceSchema.validate(req.body);

  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }
  next();
}

/**
 * Middleware to validate the request body for updating an experience.
 * @param req
 * @param res
 * @param next
 */
export function validateUpdateExperience(req: Request, res: Response, next: NextFunction) {
  if (Object.keys(req.body).length === 0) {
    throw new CustomError('BAD_REQUEST', 'Request body cannot be empty');
  }

  const { error } = updateExperienceSchema.validate(req.body);

  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }
  next();
}
