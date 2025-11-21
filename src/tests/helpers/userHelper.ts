import { signToken } from '../../lib/jwt';
import { faker } from '@faker-js/faker';
import { industries, industryRoles, IUser, User } from '../../models';
import { createManyExperiences } from './experienceHelper';
import { createManyPosts } from './postHelper';

/** * Creates a new user with random data.
 * This function generates a random email, avatar URL, password, name, phone number, industry, industry role, and location name for the user.
 * If `resetToken` is true, a reset token will also be generated.
 * @param resetToken - If true, generates a reset token for the user.
 * @param createExperiences - If true, creates 3 random experiences for the user.
 * @param createPosts - If true, creates 3 random posts for the user.
 * @returns An object containing the created user and a signed JWT token.
 */
export const createUser = async ({
  resetToken = false,
  createExperiences = false,
  createPosts = true,
}) => {
  const userData = <IUser>{
    email: faker.internet.email(),
    password: 'Password123',
    name: faker.person.fullName(),
    avatarUrl: faker.image.avatar(),
    phone: faker.phone.number(),
    industry: faker.helpers.arrayElement(industries),
    industryRoles: [faker.helpers.arrayElement(industryRoles)],
    locationName: faker.location.city(),
    isActive: true,
  };
  if (resetToken) {
    userData.resetToken = faker.string.uuid();
  }

  const user = await User.create(userData);
  if (createExperiences) {
    await createManyExperiences(user._id, 3);
  }
  if (createPosts) {
    await createManyPosts({ count: 3, author: user._id, type: 'post' });
  }

  const token = signToken(user._id.toString());
  return { user, token };
};

export const createManyUsers = async (count: number) => {
  const users: IUser[] = [];
  for (let i = 0; i < count; i++) {
    const user = await createUser({ createExperiences: true });
    users.push(user.user);
  }
  return users;
};
