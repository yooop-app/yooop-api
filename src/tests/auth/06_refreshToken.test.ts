import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { faker } from '@faker-js/faker';
import jwt from 'jsonwebtoken';

describe('POST /refresh-token', () => {
  it('Should return not found if user does not exist', async () => {
    await api.post('/refresh-token').send({ token: faker.string.uuid() }).expect(401);
  });

  it('Should successfully refresh token', async () => {
    const { token } = await createUser({});
    const res = await api.post('/refresh-token').send({ token }).expect(200);

    expect(res.body.message).toEqual('Token refreshed successfully');
    expect(res.body.token).toBeDefined();
  });

  it('Should successfully refresh an expired token', async () => {
    const { user } = await createUser({});

    // Create an expired token (expired 1 hour ago)
    const expiredToken = jwt.sign(
      { _id: user._id.toString() },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '-1h' },
    );

    const res = await api.post('/refresh-token').send({ token: expiredToken }).expect(200);

    expect(res.body.message).toEqual('Token refreshed successfully');
    expect(res.body.token).toBeDefined();
    expect(res.body.token).not.toEqual(expiredToken); // Should be a new token
    expect(res.body.results._id).toEqual(user._id.toString());
  });

  it('Should reject token with invalid signature', async () => {
    const { user } = await createUser({});

    // Create token with wrong secret
    const invalidToken = jwt.sign({ _id: user._id.toString() }, 'wrong-secret', {
      expiresIn: '1h',
    });

    const res = await api.post('/refresh-token').send({ token: invalidToken }).expect(401);

    expect(res.body.errorCode).toBe(102); // JWT_MALFORMED
  });
});
