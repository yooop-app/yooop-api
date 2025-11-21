import { Router } from 'express';
import {
  attendEvent,
  commentOnPost,
  createPost,
  deleteComment,
  deletePost,
  getAllPosts,
  getPostById,
  getPostLikes,
  getPostReposts,
  getPostComments,
  likePost,
  repostPost,
  updatePost,
} from '../controllers/postController';
import { asyncHandler } from '../middlewares/asyncHandler';
import { protect } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/uploadMiddleware';
import {
  validateCommentOnPost,
  validateCreatePost,
  validateGetPostsQuery,
  validateParamsCommentId,
  validateParamsPostId,
  validateRepostBody,
  validateUpdatePostMiddleware,
} from '../validators/postValidators'; // Assuming you have validators for posts

const router = Router();

router
  .get('/posts', protect, validateGetPostsQuery, asyncHandler(getAllPosts))
  .get('/posts/:postId', protect, validateParamsPostId, asyncHandler(getPostById))
  .post('/posts', protect, validateCreatePost, asyncHandler(createPost))
  .patch(
    '/posts/:postId',
    protect,
    validateParamsPostId,
    validateUpdatePostMiddleware,
    asyncHandler(updatePost),
  )
  .delete('/posts/:postId', protect, validateParamsPostId, asyncHandler(deletePost))
  .post('/posts/:postId/attend', protect, validateParamsPostId, asyncHandler(attendEvent))
  .post(
    '/posts/:postId/comments',
    protect,
    validateParamsPostId,
    validateCommentOnPost,
    asyncHandler(commentOnPost),
  )
  .post('/posts/:postId/likes', protect, validateParamsPostId, asyncHandler(likePost))
  .post(
    '/posts/:postId/repost',
    protect,
    validateParamsPostId,
    validateRepostBody,
    asyncHandler(repostPost),
  )
  .get('/post/:postId/likes', protect, validateParamsPostId, asyncHandler(getPostLikes))
  .get('/post/:postId/repost', protect, validateParamsPostId, asyncHandler(getPostReposts))
  .get('/post/:postId/comments', protect, validateParamsPostId, asyncHandler(getPostComments))
  .delete(
    '/posts/:postId/comments/:commentId',
    protect,
    validateParamsCommentId,
    asyncHandler(deleteComment),
  );

export default router;
