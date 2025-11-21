import { Router } from 'express';
import {
  deleteMyProfile,
  getAllUsers,
  getMyProfile,
  getUserById,
  getUserExperiences,
  getUserPosts,
  updateMyProfile,
} from '../controllers/userController';
import { protect } from '../middlewares/authMiddleware';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  validateGetUserPostsOrExperiencesQuery,
  validateGetUsers,
  validateParamsUserId,
  validateUpdateProfile,
} from '../validators/userValidators';

const router = Router();

router
  .get('/users', protect, validateGetUsers, asyncHandler(getAllUsers))
  .get('/users/:userId', protect, validateParamsUserId, asyncHandler(getUserById))
  .get(
    '/users/:userId/experiences',
    protect,
    validateParamsUserId,
    validateGetUserPostsOrExperiencesQuery,
    asyncHandler(getUserExperiences),
  )
  .get(
    '/users/:userId/posts',
    protect,
    validateParamsUserId,
    validateGetUserPostsOrExperiencesQuery,
    asyncHandler(getUserPosts),
  )
  .get('/profile', protect, asyncHandler(getMyProfile))
  .patch('/profile', protect, validateUpdateProfile, asyncHandler(updateMyProfile))
  .delete('/profile', protect, asyncHandler(deleteMyProfile));

export default router;
