import { api } from '../setup';
import { createManyUsers, createUser } from '../helpers/userHelper';

describe('GET /users/:userId/experiences Get Users Experiences', () => {
  let users = [] as any[];
  beforeAll(async () => {
    users = await createManyUsers(10);
  });
  it('Should return unauthorized if no token is provided', async () => {
    await api.get('/users/123123123/experiences').expect(401);
  });

  it('Should successfully return users experiences list', async () => {
    const { token } = await createUser({ createExperiences: true });
    const user = users[0];
    const res = await api
      .get(`/users/${user._id.toString()}/experiences`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('count');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBeGreaterThanOrEqual(0);
    expect(res.body.count).toBeGreaterThanOrEqual(0);
  });
});
