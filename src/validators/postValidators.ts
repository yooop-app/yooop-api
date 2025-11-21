import Joi from 'joi';
import { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { CustomError } from '../utils/CustomError';
import { Post, postEventTypes, postTypes } from '../models';

/**
 * Schema for validating post creation requests.
 */
const baseSchema = {
  type: Joi.string()
    .valid(...postTypes)
    .required(),
  title: Joi.string().required(),
  content: Joi.string().required(),
  mediaUrls: Joi.array().items(Joi.string().uri()).min(0),
  videoUrl: Joi.string().uri().allow('', null),
  logoUrl: Joi.string().uri().allow('', null),
};

/**
 * Extra fields for Event post types.
 */
const eventExtras = {
  startDate: Joi.date().required(),
  endDate: Joi.date(),
  startTime: Joi.string().required(),
  endTime: Joi.string(),
  eventType: Joi.string()
    .valid(...postEventTypes)
    .required(),
  locationName: Joi.string(),
  availableSeats: Joi.number().integer().min(0).required(),
};

/**
 * Extra fields for Job and Funding post types.
 */
const jobFundingExtras = {
  urls: Joi.array().items(Joi.string().uri()).min(1).required(),
};

/**
 * Base schema for update — all fields optional
 */
const baseUpdateSchema = {
  title: Joi.string(),
  content: Joi.string(),
  mediaUrls: Joi.array().items(Joi.string().uri()).min(0),
  videoUrl: Joi.string().uri().allow('', null),
  urls: Joi.array().items(Joi.string().uri()).min(0),
};

/**
 * Optional event extras
 */
const eventExtrasUpdate = {
  startDate: Joi.date(),
  endDate: Joi.date(),
  startTime: Joi.string(),
  endTime: Joi.string(),
  eventType: Joi.string().valid(...postEventTypes),
  locationName: Joi.string(),
  availableSeats: Joi.number().integer().min(0),
  mediaUrls: Joi.array().items(Joi.string().uri()),
};
// ----------------------------------------------------------------------

export const createPostSchema = Joi.object()
  .custom((value, helpers) => {
    const { type } = value;

    type ExtraSchemaType = typeof baseSchema & typeof eventExtras & typeof jobFundingExtras;
    let extraSchema: Joi.ObjectSchema<ExtraSchemaType>;
    if (type === 'event') {
      extraSchema = Joi.object({
        ...baseSchema,
        ...eventExtras,
      }) as Joi.ObjectSchema<ExtraSchemaType>;
    } else if (type === 'job' || type === 'funding') {
      extraSchema = Joi.object({
        ...baseSchema,
        ...jobFundingExtras,
      }) as Joi.ObjectSchema<ExtraSchemaType>;
    } else {
      extraSchema = Joi.object(baseSchema) as Joi.ObjectSchema<ExtraSchemaType>; // For 'post' type
    }

    const { error } = extraSchema.validate(value, { abortEarly: false });
    if (error) {
      return helpers.error('any.custom', { message: error.message });
    }

    return value;
  }, 'Conditional post validation')
  .messages({
    'any.custom': '{{#message}}',
  });

/**
 * Middleware to validate the request body for creating a post.
 * @param req
 * @param res
 * @param next
 */
export function validateCreatePost(req: Request, res: Response, next: NextFunction) {
  const { error } = createPostSchema.validate(req.body);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }
  next();
}

/**
 * Middleware to validate parameters for getting a post by ID.
 * @param req
 * @param res
 * @param next
 */
export function validateParamsPostId(req: Request, res: Response, next: NextFunction) {
  const schema = Joi.object({
    postId: Joi.string().required(),
  });

  const { error } = schema.validate(req.params);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', 'Post ID is required and must be a string');
  }

  const { postId } = req.params;
  if (!Types.ObjectId.isValid(postId)) {
    throw new CustomError('NOT_ACCEPTABLE', 'Invalid post ID format');
  }

  next();
}

const schemaMap: Record<string, Joi.ObjectSchema> = {
  post: Joi.object(baseUpdateSchema),
  event: Joi.object({ ...baseUpdateSchema, ...eventExtrasUpdate }),
  job: Joi.object(baseUpdateSchema),
  funding: Joi.object(baseUpdateSchema),
};

/**
 * Middleware to validate the request body for updating a post.
 * @param req
 * @param res
 * @param next
 */
export const validateUpdatePostMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { postId } = req.params;
  const { _id: author } = req.user;

  const post = await Post.findById(postId);

  if (!post) {
    throw new CustomError('NOT_FOUND', 'Post not found');
  }

  if (post.isPostByAdmin) {
    throw new CustomError('NOT_ACCEPTABLE', 'You cannot update a post created by an admin');
  }

  if (!post.author || post.author.toString() !== author.toString()) {
    throw new CustomError('NOT_ACCEPTABLE', 'You are not the author');
  }

  const postType = post.type;
  if (!schemaMap[postType]) {
    throw new CustomError('NOT_ACCEPTABLE', `Unsupported post type: ${postType}`);
  }

  const schema = schemaMap[postType];
  const { error } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details.map((e) => e.message).join(', '));
  }

  next();
};

/**
 * Middleware to validate query parameters for getting posts.
 * @param req
 * @param res
 * @param next
 */
export const validateGetPostsQuery = (req: Request, res: Response, next: NextFunction) => {
  const querySchema = Joi.object({
    skip: Joi.number().min(0).default(0),
    limit: Joi.number().min(1).max(100).default(10),
    type: Joi.string()
      .valid(...postTypes)
      .optional(),
  });

  const { error } = querySchema.validate(req.query);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }

  next();
};

/**
 * Middleware to validate the request body for commenting on a post.
 * @param req
 * @param res
 * @param next
 */
export const validateCommentOnPost = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    content: Joi.string().min(1).max(1000).required(),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }

  next();
};

/**
 * Middleware to validate the request body for reposting a post.
 * @param req
 * @param res
 * @param next
 */
export const validateRepostBody = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    content: Joi.string().max(1000).optional(),
  });

  const { error } = schema.validate(req.body);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.details[0].message);
  }

  next();
};

/**
 * Middleware to validate parameters for deleting a comment.
 * @param req
 * @param res
 * @param next
 */
export function validateParamsCommentId(req: Request, res: Response, next: NextFunction) {
  const schema = Joi.object({
    postId: Joi.string().required(),
    commentId: Joi.string().required(),
  });

  const { error } = schema.validate(req.params);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', 'Post ID and Comment ID are required');
  }

  const { postId, commentId } = req.params;
  if (!Types.ObjectId.isValid(postId)) {
    throw new CustomError('NOT_ACCEPTABLE', 'Invalid post ID format');
  }
  if (!Types.ObjectId.isValid(commentId)) {
    throw new CustomError('NOT_ACCEPTABLE', 'Invalid comment ID format');
  }

  next();
}
