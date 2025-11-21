import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { CustomError } from '../utils/CustomError';
import { User } from '../models';
import { signToken } from '../lib/jwt';
import crypto from 'crypto';
import { sendEmail } from '../utils/sendEmail';
import { ENV } from '../config/environments';
import path from 'path';

export const register = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email }).lean();

  if (existingUser) throw new CustomError('EMAIL_ALREADY_IN_USE');

  const user = await new User({
    name,
    email,
    password,
    activationToken: crypto.randomBytes(20).toString('hex'),
    isActive: false,
    termsAccepted: false,
  }).save();

  await sendEmail('welcome', email, {
    activationUrl: `${ENV.API_URL}/activate/${user.activationToken}`,
  });

  return res.status(201).send({
    message: 'Successfully registered',
    results: {
      _id: user._id,
      email: user.email,
    },
  });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, isActive: true }).select('+password').lean();

  if (!user) {
    throw new CustomError('NOT_FOUND');
  }

  const currentPassword = user.password;

  if (!currentPassword) throw new CustomError('INVALID_CREDENTIALS');

  const isMatch = await bcrypt.compare(password, currentPassword);

  if (!isMatch) {
    throw new CustomError('INVALID_CREDENTIALS');
  }

  const token = signToken(user._id.toString());

  return res.status(200).send({
    message: 'Successfully logged in',
    results: user,
    token,
  });
};

export const activateAccount = async (req: Request, res: Response) => {
  const { activationToken } = req.params || {};

  const user = await User.findOne({ activationToken, isActive: false });

  if (!user) {
    return res.sendFile(path.join(__dirname, '../public/email-verification-error.html'));
  }

  await User.updateOne(
    { _id: user._id },
    {
      $set: { isActive: true },
      $unset: { activationToken: '' },
    },
  );

  return res.sendFile(path.join(__dirname, '../public/email-verified.html'));
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body || {};
  if (!email) throw new CustomError('MISSING_PARAMETERS', 'Email is required for password reset');

  const user = await User.findOne({ email }).lean();

  if (user) {
    // Generate a password reset token
    const token = crypto.randomBytes(32).toString('hex');

    // Set token
    await User.updateOne({ _id: user._id }, { resetToken: token });

    // Create reset URL
    const resetUrl = `${process.env.API_URL}/reset/${token}`;

    // Send email with reset link
    await sendEmail('resetPassword', email, { resetUrl });
  }

  return res.status(200).send({
    message: 'Successfully initiated password reset',
  });
};

export const resetPassword = async (req: Request, res: Response) => {
  const { resetToken } = req.params || {};
  const { newPassword } = req.body || {};

  const user = await User.findOne({
    resetToken,
  });

  if (!user) throw new CustomError('NOT_FOUND', 'Invalid or expired password reset token');

  const hashed = await bcrypt.hash(newPassword, 10);

  await User.updateOne(
    { _id: user._id },
    {
      $set: { password: hashed },
      $unset: { resetToken: '' },
    },
  );

  return res.status(200).send({ message: 'Password reset successfully' });
};

export const resetPasswordRedirect = async (req: Request, res: Response) => {
  const { resetToken } = req.params || {};

  if (!resetToken) {
    throw new CustomError('MISSING_PARAMETERS');
  }

  const user = await User.findOne({ resetToken }).lean();

  if (!user) {
    throw new CustomError('NOT_FOUND', 'Invalid or expired password reset token');
  }

  res.sendFile(path.join(__dirname, '../public/reset-password.html'));
};

export const acceptTerms = async (req: Request, res: Response) => {
  const { _id: userId } = req.user;

  const user = await User.findOne({ _id: userId }).lean();

  if (!user) {
    throw new CustomError('NOT_FOUND', 'User not found');
  }

  if (user?.termsAcceptedVersion === ENV.CURRENT_TERMS_VERSION) {
    throw new CustomError('NOT_ACCEPTABLE', 'You have already accepted the latest terms.');
  }

  await User.updateOne(
    { _id: userId, termsAccepted: false },
    {
      $set: {
        termsAccepted: true,
        termsAcceptedAt: new Date(),
        termsAcceptedVersion: ENV.CURRENT_TERMS_VERSION,
      },
    },
  );

  return res.status(200).send({
    message: 'Terms accepted successfully',
  });
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      throw new CustomError('MISSING_PARAMETERS', 'Token is required');
    }
    // Decode token without verifying expiration (allows expired tokens to be refreshed)
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret', {
      ignoreExpiration: true,
    }) as { _id: string };

    if (!decoded || !decoded._id) {
      throw new CustomError('INVALID_TOKEN', 'Token is invalid');
    }

    const user = await User.findById(decoded._id).select('-password').lean();

    if (!user) {
      throw new CustomError('NOT_FOUND', 'User not found');
    }

    const newToken = signToken(user._id.toString());

    return res.status(200).send({
      message: 'Token refreshed successfully',
      results: {
        _id: user._id,
        email: user.email,
        name: user.name,
      },
      token: newToken,
    });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      throw new CustomError('JWT_MALFORMED');
    }
    throw error;
  }
};

export const changePassword = async (req: Request, res: Response) => {
  const { oldPassword, newPassword } = req.body;
  const { _id } = req.user;
  const user = await User.findOne({ _id }, { password: 1 }).lean();

  if (!user) throw new CustomError('NOT_FOUND', 'User not found');

  if (!bcrypt.compareSync(oldPassword, user.password ?? '')) {
    throw new CustomError('INVALID_CREDENTIALS');
  }

  const password = bcrypt.hashSync(newPassword, 10);
  await User.updateOne({ _id }, { $set: { password } });

  return res.status(200).send({
    message: 'Password successfully updated',
  });
};
