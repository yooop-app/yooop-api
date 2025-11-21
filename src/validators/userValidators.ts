import { NextFunction, Request, Response } from 'express';
import Joi from 'joi';
import { Types } from 'mongoose';
import { CustomError } from '../utils/CustomError';
import { industries, industryRoles } from '../models';

const updateProfileSchema = Joi.object({
  name: Joi.string(),
  bio: Joi.string().allow(''),
  avatarUrl: Joi.string().uri().allow(''),
  locationName: Joi.string().allow(''),
  industry: Joi.string()
    .valid(...industries)
    .allow(null, ''),
  industryRoles: Joi.array()
    .items(Joi.string().valid(...industryRoles))
    .allow(null),
  companyName: Joi.string().allow('', null),
});

const industrySchema = Joi.alternatives()
  .try(Joi.array().items(Joi.string().valid(...industries)), Joi.string().valid(...industries))
  .optional()
  .custom((val) => (Array.isArray(val) ? val : [val]));

const roleSchema = Joi.alternatives()
  .try(
    Joi.array().items(Joi.string().valid(...industryRoles)),
    Joi.string().valid(...industryRoles),
  )
  .optional()
  .custom((val) => (Array.isArray(val) ? val : [val]));

const getUsersQuerySchema = Joi.object({
  skip: Joi.number().integer().min(0),
  limit: Joi.number().integer().min(1).max(100),
  search: Joi.string().optional().allow(''),
  industries: industrySchema,
  industryRoles: roleSchema,
});

const getExperiencesAndPostsQuerySchema = Joi.object({
  skip: Joi.number().integer().min(0),
  limit: Joi.number().integer().min(1).max(100),
});

/**
 * Middleware to validate parameters for getting a user by ID.
 * @param req
 * @param res
 * @param next
 */
export function validateParamsUserId(req: Request, res: Response, next: NextFunction) {
  const schema = Joi.object({
    userId: Joi.string().required(),
  });

  const { error } = schema.validate(req.params);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', 'User ID is required and must be a string');
  }

  const { userId } = req.params;
  if (!Types.ObjectId.isValid(userId)) {
    throw new CustomError('NOT_ACCEPTABLE', 'Invalid user ID format');
  }

  next();
}

/**
 * Middleware to validate the request body for creating a post.
 * @param req
 * @param res
 * @param next
 */
export function validateUpdateProfile(req: Request, res: Response, next: NextFunction) {
  const { error } = updateProfileSchema.validate(req.body);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }
  next();
}

/**
 * Middleware to validate the query parameters for getting users.
 * @param req
 * @param res
 * @param next
 */
export function validateGetUsers(req: Request, res: Response, next: NextFunction) {
  const { error } = getUsersQuerySchema.validate(req.query);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }
  next();
}

/**
 * Middleware to validate the query parameters for getting a user's experiences and posts.
 * @param req
 * @param res
 * @param next
 */
export function validateGetUserPostsOrExperiencesQuery(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { error } = getExperiencesAndPostsQuerySchema.validate(req.query);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }
  next();
}
