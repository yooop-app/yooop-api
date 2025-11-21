import { Router } from 'express';
import {
  acceptTerms,
  changePassword,
  forgotPassword,
  activateAccount,
  login,
  refreshToken,
  register,
  resetPassword,
  resetPasswordRedirect,
} from '../controllers/authController';
import { asyncHandler } from '../middlewares/asyncHandler';
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
  validateChangePassword,
  validateActivateAccount,
} from '../validators/authValidators';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router
  .post('/login', validateLogin, asyncHandler(login))
  .post('/register', validateRegister, asyncHandler(register))
  .get('/activate/:activationToken', validateActivateAccount, asyncHandler(activateAccount))
  .post('/forgot-password', validateForgotPassword, asyncHandler(forgotPassword))
  .patch('/reset-password/:resetToken', validateResetPassword, asyncHandler(resetPassword))
  .patch('/change-password', protect, validateChangePassword, asyncHandler(changePassword))
  .get('/reset/:resetToken', asyncHandler(resetPasswordRedirect))
  .post('/accept-terms', protect, asyncHandler(acceptTerms))
  .post('/refresh-token', asyncHandler(refreshToken));

export default router;
