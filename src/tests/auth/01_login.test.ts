import { api } from '../setup';
import { createUser } from '../helpers/userHelper';

describe('POST /login', () => {
  it('Should return invalid credentials for non existing user', async () => {
    const res = await api
      .post('/login')
      .send({
        email: 'wrong@example.com',
        password: 'invalid',
      })
      .expect(404);
    expect(res.body.message).toBe('Not Found');
  });
  it('Should return invalid credentials for existing user', async () => {
    const { user } = await createUser({});
    const res = await api
      .post('/login')
      .send({
        email: user.email,
        password: 'invalid',
      })
      .expect(401);
    expect(res.body.message).toBe('Invalid credentials');
  });
  it('Should successfully login', async () => {
    const { user } = await createUser({});
    const res = await api
      .post('/login')
      .send({
        email: user.email,
        password: 'Password123',
      })
      .expect(200);
    expect(res.body.message).toBe('Successfully logged in');
    expect(res.body.token).toBeDefined();
    expect(res.body.results).toBeDefined();
  });
});
