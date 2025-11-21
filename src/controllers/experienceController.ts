import { Request, Response } from 'express';
import { Experience, Post } from '../models';
import { CustomError } from '../utils/CustomError';

export const createExperience = async (req: Request, res: Response) => {
  const { _id: user } = req.user;

  const experience = await Experience.create({
    ...req.body,
    user,
  });

  return res.status(201).send({
    message: 'Successfully created experience',
    results: experience,
  });
};

export const createPostForExperience = async (req: Request, res: Response) => {
  // ToDo Not in use for now. TBD in future (share my experience on timeline)
  const { experienceId } = req.params;
  const { content } = req.body;
  const { _id: user } = req.user;

  // Find the experience to ensure it exists and belongs to the user
  const experience = await Experience.findOne({ _id: experienceId, user });

  if (!experience) {
    throw new CustomError('NOT_FOUND', 'Experience not found');
  }

  // Create a post for the experience
  const post = await Post.create({
    user,
    type: 'post',
    title: experience.title,
    content,
    experience: experience._id,
  });

  return res.status(201).send({
    message: 'Successfully created post for experience',
    results: post,
  });
};

export const getAllExperiences = async (req: Request, res: Response) => {
  const { _id: user } = req.user;
  const experiences = await Experience.find({ user }).sort('-startDate').lean();

  return res.status(200).send({
    message: 'Successfully returned my list of experiences',
    results: experiences,
  });
};

export const editExperience = async (req: Request, res: Response) => {
  const { experienceId } = req.params;
  const { _id: user } = req.user;

  const experience = await Experience.findOneAndUpdate({ _id: experienceId, user }, req.body, {
    new: true,
    runValidators: true,
  }).populate('user', 'name avatarUrl locationName industryRoles industry companyName');

  if (!experience) {
    throw new CustomError(
      'NOT_FOUND',
      'Experience not found or you do not have permission to edit it',
    );
  }

  return res.status(200).send({
    message: 'Successfully updated experience',
    results: experience,
  });
};

export const deleteExperience = async (req: Request, res: Response) => {
  const { experienceId } = req.params;
  const { _id: user } = req.user;

  const experience = await Experience.findOneAndDelete({ _id: experienceId, user });

  if (!experience) {
    throw new CustomError(
      'NOT_FOUND',
      'Experience not found or you do not have permission to delete it',
    );
  }

  return res.status(200).send({
    message: 'Successfully deleted experience',
  });
};
