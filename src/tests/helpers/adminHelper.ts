import { signToken } from '../../lib/jwt';
import { faker } from '@faker-js/faker';
import { IUser, User } from '../../models';

/**
 * Creates a new admin user with random data.
 * This function generates a random email, avatar URL, password, and name for the admin.
 * If `resetToken` is true, a reset token will also be generated.
 * @param resetToken
 */
export const createAdmin = async ({ resetToken = false }) => {
  const adminData = <IUser>{
    email: faker.internet.email(),
    avatarUrl: faker.image.avatar(),
    password: 'Password123',
    name: faker.person.fullName(),
    isAdmin: true,
  };

  if (resetToken) {
    adminData.resetToken = faker.string.uuid();
  }
  const user = await new User(adminData).save();
  const token = signToken(user._id.toString());
  return { user, token };
};
