import { faker } from '@faker-js/faker';
import { Types } from 'mongoose';
import { Experience, IExperience } from '../../models';

/**
 * Creates a single experience for a user.
 * This function generates a random experience with the provided user ID and optional overrides.
 * If `currentWorkplace` is true, the `endDate` will be omitted.
 * @param userId
 * @param overrides
 */
export const createExperience = async (
  userId: Types.ObjectId,
  overrides: Partial<Omit<IExperience, '_id' | 'user' | 'createdAt' | 'updatedAt'>> = {},
) => {
  const now = new Date();
  const defaultExperience: Partial<IExperience> = {
    user: userId,
    title: faker.person.jobTitle(),
    locationName: faker.location.city(),
    companyName: faker.company.name(),
    currentWorkplace: false,
    startDate: faker.date.past(),
    endDate: now,
    ...overrides,
  };

  // Remove `endDate` if `currentWorkplace` is true
  if (defaultExperience.currentWorkplace) {
    delete defaultExperience.endDate;
  }

  return new Experience(defaultExperience).save();
};

/**
 * Creates multiple experiences for a user.
 * @param userId - The ID of the user for whom experiences are created.
 * @param count - The number of experiences to create.
 * @param overrides - Optional overrides for the experience fields.
 * @return An array of created experiences.
 */
export const createManyExperiences = async (
  userId: Types.ObjectId,
  count: number,
  overrides: Partial<Omit<IExperience, '_id' | 'user' | 'createdAt' | 'updatedAt'>> = {},
) => {
  const experiences: IExperience[] = [];
  for (let i = 0; i < count; i++) {
    const experience = await createExperience(userId, overrides);
    experiences.push(experience);
  }
  return experiences;
};
