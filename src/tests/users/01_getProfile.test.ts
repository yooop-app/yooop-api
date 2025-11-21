import { api } from '../setup';
import { createUser } from '../helpers/userHelper';

describe('GET /profile', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.get('/profile').expect(401);
  });
  it('Should successfully return my profile', async () => {
    const { token } = await createUser({});
    const res = await api.get('/profile').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body).toHaveProperty('message', 'Successfully returned profile');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('_id');
    expect(res.body.results).toHaveProperty('name');
    expect(res.body.results).toHaveProperty('email');
    expect(res.body.results).toHaveProperty('avatarUrl');
    expect(res.body.results).toHaveProperty('createdAt');
    expect(res.body.results).toHaveProperty('updatedAt');
    expect(res.body.results).not.toHaveProperty('password');
  });
});
