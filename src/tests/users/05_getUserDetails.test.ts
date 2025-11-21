import { api } from '../setup';
import { createManyUsers, createUser } from '../helpers/userHelper';

describe('GET /users/:userId Get User Details', () => {
  let users = [] as any[];
  beforeAll(async () => {
    users = await createManyUsers(10);
  });
  it('Should return unauthorized if no token is provided', async () => {
    await api.get('/users/123123123').expect(401);
  });

  it('Should successfully return users details', async () => {
    const { token } = await createUser({ createExperiences: true });
    const user = users[0];
    const res = await api
      .get(`/users/${user._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('posts');
    expect(res.body.results).toHaveProperty('experiences');
    expect(Array.isArray(res.body.results.posts)).toBe(true);
    expect(Array.isArray(res.body.results.experiences)).toBe(true);
    expect(res.body.results.posts.length).toBeGreaterThanOrEqual(0);
    expect(res.body.results.experiences.length).toBeGreaterThanOrEqual(0);
    expect(res.body.results).toHaveProperty('user');
    expect(res.body.results.user).toHaveProperty('_id', user._id.toString());
    expect(res.body.results.user).toHaveProperty('email', user.email);
    expect(res.body.results.user).toHaveProperty('name', user.name);
    expect(res.body.results.user).toHaveProperty('industry', user.industry);
    expect(res.body.results.user).toHaveProperty('industryRoles', user.industryRoles);
  });
});
