import { Request, Response } from 'express';
import { Comment, IUser, Post, User } from '../models';
import { CustomError } from '../utils/CustomError';
import { sendEmail } from '../utils/sendEmail';

export const getAllPosts = async (req: Request, res: Response) => {
  const { skip = 0, limit = 50, type } = req.query;

  interface PostQuery {
    type?: string;
  }

  const query: PostQuery = {};

  if (type && type !== 'all') {
    query.type = type as string;
  }

  const [results, count] = await Promise.all([
    Post.find(query)
      .populate('author', 'name avatarUrl locationName industryRoles industry companyName')
      .populate({
        path: 'repost',
        populate: [
          {
            path: 'author',
            select: 'name avatarUrl locationName industryRoles industry companyName',
          },
        ],
      })
      .populate('likes', 'name avatarUrl locationName industryRoles industry companyName')
      .populate('repostsBy', 'name avatarUrl locationName industryRoles industry companyName')
      .skip(Number(skip))
      .limit(Number(limit))
      .sort({ createdAt: -1 })
      .lean(),
    Post.countDocuments(query),
  ]);

  return res.status(200).send({
    message: 'Successfully fetched all posts',
    results,
    count,
  });
};

export const getPostById = async (req: Request, res: Response) => {
  const { postId } = req.params;

  const [post, comments] = await Promise.all([
    Post.findOne({ _id: postId })
      .populate('author', 'name avatarUrl locationName industryRoles industry companyName')
      .populate('likes', 'name avatarUrl locationName industryRoles industry companyName')
      .populate({
        path: 'repost',
        populate: [
          {
            path: 'author',
            select: 'name avatarUrl locationName industryRoles industry companyName',
          },
        ],
      })
      .populate('attendees', 'name avatarUrl locationName industryRoles industry companyName')
      .populate('repostsBy', 'name avatarUrl locationName industryRoles industry companyName')
      .lean(),
    Comment.find({ post: postId })
      .populate('author', 'name avatarUrl companyName')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  return res.status(200).send({
    message: 'Successfully returned post details',
    results: {
      post,
      comments,
    },
  });
};

export const getPostLikes = async (req: Request, res: Response) => {
  const { postId } = req.params;

  const post = await Post.findById(postId).populate(
    'likes',
    'name avatarUrl locationName industryRoles industry companyName',
  );

  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  return res.status(200).send({
    message: 'Successfully returned list of users who liked the post',
    results: post.likes,
  });
};

export const getPostReposts = async (req: Request, res: Response) => {
  const { postId } = req.params;

  const post = await Post.findById(postId).populate(
    'repostsBy',
    'name avatarUrl locationName industryRoles industry companyName',
  );

  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  return res.status(200).send({
    message: 'Successfully returned list of users who reposted the post',
    results: post.repostsBy,
  });
};

export const getPostComments = async (req: Request, res: Response) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);

  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  const results = await Comment.find({ post: postId })
    .populate('author', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).send({
    message: 'Successfully returned list of comments on the post',
    results,
  });
};

export const createPost = async (req: Request, res: Response) => {
  const { _id } = req.user;
  const results = await Post.create({
    ...req.body,
    author: _id,
  });
  return res.status(201).send({
    message: 'Successfully created post',
    results,
  });
};

export const updatePost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { _id: author } = req.user;
  const results = await Post.findOneAndUpdate(
    {
      _id: postId,
      author,
    },
    { $set: req.body },
    { new: true, runValidators: true },
  );

  return res.status(200).send({
    message: 'Successfully updated the post',
    results,
  });
};

export const deletePost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { _id: author } = req.user;

  const post = await Post.findOne({ _id: postId });

  // 1. Make sure the post exists
  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  // 2. Make sure the post belongs to the user
  if (post.isPostByAdmin || !post.author || post.author.toString() !== author.toString()) {
    throw new CustomError('FORBIDDEN', 'You do not have permission to delete this post');
  }

  if (post.repost) {
    await Post.updateOne(
      { _id: post.repost },
      { $inc: { repostCount: -1 }, $pull: { repostsBy: author } },
    );
  }

  await Promise.all([Post.deleteOne({ _id: postId, author }), Post.deleteMany({ repost: postId })]);

  return res.status(204).send();
};

export const attendEvent = async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { _id: userId } = req.user;

  const [post, attendee] = await Promise.all([
    Post.findById(postId).populate('author', 'name email'),
    User.findById(userId).select('_id name email'),
  ]);

  // 1. Make sure the post exists
  if (!post) throw new CustomError('NOT_FOUND', 'Event not found');

  // 2. Make sure the post is an event
  if (post.type !== 'event') {
    throw new CustomError('NOT_ACCEPTABLE', 'This post is not an event');
  }

  // // 3. Check if event has started
  // if (post.startDate && post.startDate <= new Date()) {
  //   throw new CustomError('NOT_ACCEPTABLE', 'Event has already started');
  // }

  // 4. Make sure the user is not already attending
  if (post.attendees && post.attendees.includes(userId)) {
    throw new CustomError('NOT_ACCEPTABLE', 'You have already attended this event');
  }

  // 5. Check if seats are available
  const seatsTaken = post.attendees?.length ?? 0;
  const seatsAvailable = post.availableSeats ?? Infinity; // Treat undefined as unlimited seats
  if (seatsTaken >= seatsAvailable) {
    throw new CustomError('NOT_ACCEPTABLE', 'No available seats left');
  }

  await Post.updateOne({ _id: postId }, { $addToSet: { attendees: userId } });

  // Send email notification to the event poster
  try {
    const author = post.author as IUser; // Cast to access populated fields
    if (author && author.email) {
      await sendEmail(
        'event-application-notification',
        author.email,
        {
          organizerName: author.name || 'Employer',
          attendeeFullName: attendee?.name || 'A user',
          eventTitle: post.title || 'Event Posting',
          attendeeEmail: attendee?.email || '',
        },
        `New Event Attendee – ${post.title}`,
      );
    }
  } catch (emailError) {
    console.error('Failed to send event application notification email:', emailError);
    // Don't fail the application if email fails
  }

  return res.status(200).send({
    message: 'Successfully attended the event',
  });
};

export const commentOnPost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { _id: userId } = req.user;
  const { content } = req.body;

  const post = await Post.findById(postId);

  // 1. Make sure the post exists
  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  // 2. Make sure the post is not a job
  if (post.type === 'job') {
    throw new CustomError('NOT_ACCEPTABLE', 'Comments are not allowed on this type of post');
  }

  // 3. Create the comment
  await Promise.all([
    new Comment({
      post: postId,
      author: userId,
      content,
    }).save(),
    Post.updateOne({ _id: postId }, { $inc: { commentCount: 1 } }),
  ]);

  return res.status(201).send({
    message: 'Successfully commented on the post',
  });
};

export const likePost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { _id: userId } = req.user;

  const post = await Post.findById(postId);

  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  if (post.type === 'job') {
    throw new CustomError('NOT_ACCEPTABLE', 'Likes are not allowed on this type of post');
  }

  const isLiked = post.likes?.includes(userId);

  const updateSet: any = {};

  if (isLiked) {
    updateSet.$inc = { likeCount: -1 };
    updateSet.$pull = { likes: userId };
  } else {
    updateSet.$inc = { likeCount: 1 };
    updateSet.$addToSet = { likes: userId };
  }

  await Post.updateOne({ _id: postId }, updateSet);

  return res.status(200).send({
    message: `Successfully ${isLiked ? 'unliked' : 'liked'} the post`,
  });
};

export const repostPost = async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { _id: userId } = req.user;
  const { content } = req.body || {};

  const post = await Post.findById(postId).select('-__v -createdAt -updatedAt').lean();

  if (!post) throw new CustomError('NOT_FOUND', 'Post not found');

  if (post.type === 'job') {
    throw new CustomError('NOT_ACCEPTABLE', 'Reposting job posts is not allowed');
  }

  if (post.author?.toString() === userId.toString()) {
    throw new CustomError('NOT_ACCEPTABLE', 'You cannot repost your own post');
  }

  // Resolve to original post ID
  const originalPostId = post.repost ? post.repost.toString() : post._id.toString();

  // Prevent duplicate reposts by the same user for the same original
  const alreadyReposted = await Post.exists({
    author: userId,
    repost: originalPostId,
  });

  if (alreadyReposted) {
    throw new CustomError('CONFLICT', 'You already reposted this post');
  }

  // Create the repost
  const repostedPost = await Post.create({
    author: userId,
    repost: originalPostId,
    type: post.type,
    content,
  });

  // Update original post's counters
  await Post.updateOne(
    { _id: originalPostId },
    { $inc: { repostCount: 1 }, $addToSet: { repostsBy: userId } },
  );

  return res.status(200).send({
    message: 'Successfully reposted the post',
    results: repostedPost,
  });
};

export const deleteComment = async (req: Request, res: Response) => {
  const { postId, commentId } = req.params;
  const { _id: userId } = req.user;

  const comment = await Comment.findById(commentId);

  // 1. Make sure the comment exists
  if (!comment) throw new CustomError('NOT_FOUND', 'Comment not found');

  // 2. Make sure the comment belongs to the correct post
  if (comment.post.toString() !== postId) {
    throw new CustomError('NOT_ACCEPTABLE', 'Comment does not belong to this post');
  }

  // 3. Make sure the user is the author of the comment
  if (comment.author.toString() !== userId.toString()) {
    throw new CustomError('FORBIDDEN', 'You do not have permission to delete this comment');
  }

  // 4. Delete the comment and decrement the comment count
  await Promise.all([
    Comment.deleteOne({ _id: commentId }),
    Post.updateOne({ _id: postId }, { $inc: { commentCount: -1 } }),
  ]);

  return res.status(204).send();
};
