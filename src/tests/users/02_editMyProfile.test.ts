import { faker } from '@faker-js/faker';
import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { industries, industryRoles, User } from '../../models';

describe('PATCH profile', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.patch('/profile').expect(401);
  });

  it('Should return not acceptable for email parameter', async () => {
    const { token } = await createUser({});
    const body = {
      email: faker.internet.email(),
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body).toHaveProperty('message', '"email" is not allowed');
  });

  it('Should return not acceptable if name sent is empty', async () => {
    const { token } = await createUser({});
    const body = {
      name: '',
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body).toHaveProperty('message', '"name" is not allowed to be empty');
  });

  it('Should successfully edit my profile', async () => {
    const { token } = await createUser({});
    const body = {
      name: 'Updated Name',
      bio: 'This is an updated bio',
      avatarUrl: 'https://example.com/avatar.jpg',
      locationName: 'Updated Location',
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('message', 'Successfully updated profile');
    expect(res.body.results).toHaveProperty('name', body.name);
    expect(res.body.results).toHaveProperty('bio', body.bio);
    expect(res.body.results).toHaveProperty('avatarUrl', body.avatarUrl);
    expect(res.body.results).toHaveProperty('locationName', body.locationName);
  });

  it('Should successfully remove companyName by setting it to null', async () => {
    const { user, token } = await createUser({ createPosts: false });

    // First, set a companyName
    await User.updateOne({ _id: user._id }, { companyName: 'Test Company' });

    // Verify companyName is set
    const userBefore = await User.findById(user._id).lean();
    expect(userBefore?.companyName).toBe('Test Company');

    // Remove companyName by setting it to null
    const body = {
      companyName: null,
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Successfully updated profile');
    expect(res.body.results).toHaveProperty('companyName', null);

    // Verify in database
    const userAfter = await User.findById(user._id).lean();
    expect(userAfter?.companyName).toBeNull();
  });

  it('Should successfully remove companyName by setting it to empty string', async () => {
    const { user, token } = await createUser({ createPosts: false });

    // First, set a companyName
    await User.updateOne({ _id: user._id }, { companyName: 'Test Company' });

    // Verify companyName is set
    const userBefore = await User.findById(user._id).lean();
    expect(userBefore?.companyName).toBe('Test Company');

    // Remove companyName by setting it to empty string
    const body = {
      companyName: '',
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Successfully updated profile');
    // Empty string should be converted to null or empty
    expect([null, ''].includes(res.body.results.companyName)).toBe(true);
  });

  it('Should successfully remove industryRoles by setting it to null', async () => {
    const { user, token } = await createUser({ createPosts: false });

    // First, set industryRoles
    await User.updateOne(
      { _id: user._id },
      { industryRoles: [faker.helpers.arrayElement(industryRoles)] },
    );

    // Verify industryRoles is set
    const userBefore = await User.findById(user._id).lean();
    expect(userBefore?.industryRoles).toBeDefined();
    expect(Array.isArray(userBefore?.industryRoles)).toBe(true);

    // Remove industryRoles by setting it to null
    const body = {
      industryRoles: null,
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Successfully updated profile');
    expect(res.body.results).toHaveProperty('industryRoles', null);

    // Verify in database
    const userAfter = await User.findById(user._id).lean();
    expect(userAfter?.industryRoles).toBeNull();
  });

  it('Should return not acceptable when sending empty string for industryRoles', async () => {
    const { token } = await createUser({ createPosts: false });

    const body = {
      industryRoles: '',
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);

    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('industryRoles');
  });

  it('Should return not acceptable when sending invalid industryRole', async () => {
    const { token } = await createUser({ createPosts: false });

    const body = {
      industryRoles: ['Invalid Role Name'],
    };
    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);

    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('industryRoles');
  });

  it('Should successfully update companyName and industryRoles', async () => {
    const { token } = await createUser({ createPosts: false });

    const body = {
      companyName: 'New Tech Corp',
      industryRoles: [faker.helpers.arrayElement(industryRoles)],
      industry: faker.helpers.arrayElement(industries),
    };

    const res = await api
      .patch('/profile')
      .send(body)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body).toHaveProperty('message', 'Successfully updated profile');
    expect(res.body.results).toHaveProperty('companyName', body.companyName);
    expect(res.body.results).toHaveProperty('industryRoles');
    expect(res.body.results.industryRoles).toEqual(body.industryRoles);
    expect(res.body.results).toHaveProperty('industry', body.industry);
  });
});
