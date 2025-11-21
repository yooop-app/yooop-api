import { Router } from 'express';
import {
  createExperience,
  deleteExperience,
  editExperience,
  getAllExperiences,
} from '../controllers/experienceController';
import { protect } from '../middlewares/authMiddleware';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  validateCreateExperience,
  validateExperienceId,
  validateUpdateExperience,
} from '../validators/experienceValidators';

const router = Router();

router
  .post('/experiences', protect, validateCreateExperience, asyncHandler(createExperience))
  .get('/experiences', protect, asyncHandler(getAllExperiences))
  .patch(
    '/experiences/:experienceId',
    protect,
    validateExperienceId,
    validateUpdateExperience,
    asyncHandler(editExperience),
  )
  .delete(
    '/experiences/:experienceId',
    protect,
    validateExperienceId,
    asyncHandler(deleteExperience),
  );

export default router;
