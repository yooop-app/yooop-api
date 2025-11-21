import { api } from '../setup';
import { createManyUsers, createUser } from '../helpers/userHelper';

describe('GET /users Get All Users', () => {
  let users = [] as any[];
  beforeAll(async () => {
    users = await createManyUsers(10);
  });
  it('Should return unauthorized if no token is provided', async () => {
    await api.get('/users').expect(401);
  });

  it('Should return all users', async () => {
    const { token } = await createUser({});
    // Create multiple users for testing
    await createManyUsers(5);
    const res = await api.get('/users').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toBeInstanceOf(Array);
  });

  it('Should return users with pagination', async () => {
    const { token } = await createUser({});
    const res = await api
      .get('/users?skip=0&limit=10')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body.results.length).toBeLessThanOrEqual(10);
  });
  it('Should successfully return searched users', async () => {
    const { token } = await createUser({});
    const res = await api
      .get(`/users?search=${users[0].email}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body.results.length).toEqual(1);
  });
});
