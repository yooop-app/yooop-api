import { Request, Response } from 'express';
import { CustomError } from '../utils/CustomError';
import { Comment, Experience, Post, User } from '../models';

export const getAllUsers = async (req: Request, res: Response) => {
  const { skip = 0, limit = 20 } = req.query;
  const { search, industries, industryRoles } = req.query;

  const query: any = {
    isActive: true,
  };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (industries) {
    query.industry = { $in: Array.isArray(industries) ? industries : [industries] };
  }
  if (industryRoles) {
    query.industryRoles = { $in: Array.isArray(industryRoles) ? industryRoles : [industryRoles] };
  }

  const [results, count] = await Promise.all([
    User.find(query, {
      name: 1,
      avatarUrl: 1,
      industryRoles: 1,
      locationName: 1,
    })
      .skip(Number(skip))
      .limit(Number(limit))
      .sort('-createdAt')
      .lean(),
    User.countDocuments(query),
  ]);

  return res.status(200).send({
    message: 'Successfully fetched all users',
    results,
    count,
  });
};

export const getUserById = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const user = await User.findOne({ _id: userId }, { password: 0 }).lean();

  if (!user) throw new CustomError('NOT_FOUND', 'User not found');

  const [posts, experiences, currentWorkplace] = await Promise.all([
    Post.find({ author: userId }).lean(),
    Experience.find({ user: userId }).sort('-startDate').lean(),
    Experience.findOne({ user: userId, currentWorkplace: true }).lean(),
  ]);

  return res.status(200).send({
    message: 'Successfully returned user profile',
    results: {
      user,
      posts,
      experiences,
      currentWorkplace,
    },
  });
};

export const getUserExperiences = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { skip = 0, limit = 20 } = req.query;

  const user = await User.findOne({ _id: userId }, { password: 0 }).lean();

  if (!user) throw new CustomError('NOT_FOUND', 'User not found');

  const [results, count] = await Promise.all([
    Experience.find({ user: userId })
      .skip(Number(skip))
      .limit(Number(limit))
      .sort('-startDate')
      .lean(),
    Experience.countDocuments({ user: userId }),
  ]);

  return res.status(200).send({
    message: 'Successfully returned list of users experiences',
    results,
    count,
  });
};

export const getUserPosts = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { skip = 0, limit = 20 } = req.query;

  const user = await User.findOne({ _id: userId }, { password: 0 }).lean();

  if (!user) throw new CustomError('NOT_FOUND', 'User not found');

  const [results, count] = await Promise.all([
    Post.find({ author: userId })
      .populate('author', 'name avatarUrl locationName industryRoles industry companyName')
      .populate('repostsBy', 'name avatarUrl locationName industryRoles industry companyName')
      .populate({
        path: 'repost',
        populate: [
          {
            path: 'author',
            select: 'name avatarUrl locationName industryRoles industry companyName',
          },
        ],
      })
      .skip(Number(skip))
      .limit(Number(limit))
      .sort({ createdAt: -1 })
      .lean(),
    Post.countDocuments({ author: userId }),
  ]);

  return res.status(200).send({
    message: 'Successfully returned list of users posts',
    results,
    count,
  });
};

export const updateMyProfile = async (req: Request, res: Response) => {
  const { _id } = req.user;
  const { name, bio, avatarUrl, locationName, industry, industryRoles, companyName } = req.body;

  const user = await User.findOneAndUpdate(
    { _id },
    { $set: { name, bio, avatarUrl, locationName, industry, industryRoles, companyName } },
    { new: true, runValidators: true },
  ).lean();

  return res.status(200).send({
    message: 'Successfully updated profile',
    results: user,
  });
};

export const deleteMyProfile = async (req: Request, res: Response) => {
  const { _id } = req.user;

  // Get all comments by the user to track which posts need their counts updated
  const userComments = await Comment.find({ author: _id }).lean();

  // Count comments per post
  const commentCountByPost = userComments.reduce(
    (acc, comment) => {
      const postId = comment.post.toString();
      acc[postId] = (acc[postId] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Delete user data and update related documents
  await Promise.all([
    User.deleteOne({ _id }),
    Post.deleteMany({ author: _id }),
    Experience.deleteMany({ user: _id }),
    Comment.deleteMany({ author: _id }),
    Post.updateMany({ likes: _id }, { $pull: { likes: _id }, $inc: { likeCount: -1 } }),
    Post.updateMany({ repostsBy: _id }, { $pull: { repostsBy: _id }, $inc: { repostCount: -1 } }),
    // Update comment counts for all affected posts
    ...Object.entries(commentCountByPost).map(([postId, count]) =>
      Post.updateOne({ _id: postId }, { $inc: { commentCount: -count } }),
    ),
  ]);

  return res.status(200).send({
    message: 'Successfully deleted profile',
  });
};

export const getMyProfile = async (req: Request, res: Response) => {
  const { _id } = req.user;

  const user = await User.findOne({ _id }).select('-password');

  if (!user) throw new CustomError('NOT_FOUND', 'User not found');

  return res.status(200).send({
    message: 'Successfully returned profile',
    results: user,
  });
};
