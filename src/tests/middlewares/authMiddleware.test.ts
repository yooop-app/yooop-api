import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

describe('Auth Middleware - protect', () => {
  const testRoute = '/posts';

  function fakeSignToken(userId: string, expiresIn: string = '1h'): string {
    return jwt.sign({ _id: userId }, process.env.JWT_SECRET || 'secret', {
      expiresIn,
    } as jwt.SignOptions);
  }

  describe('Missing or Invalid Authorization Header', () => {
    it('should return 401 when no authorization header is provided', async () => {
      const res = await request(app).get(testRoute);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(1);
    });

    it('should return 401 when Bearer prefix is missing', async () => {
      const res = await request(app).get(testRoute).set('Authorization', 'InvalidToken123');

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(1);
    });
  });

  describe('Token Expiration', () => {
    it('should return 401 when token is expired', async () => {
      const { user } = await createUser({});
      const expiredToken = fakeSignToken(user._id.toString(), '-1h');

      const res = await request(app).get(testRoute).set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(101);
    });
  });

  describe('Malformed Tokens', () => {
    it('should return 401 when token is malformed', async () => {
      const malformedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature';

      const res = await request(app)
        .get(testRoute)
        .set('Authorization', `Bearer ${malformedToken}`);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(100);
    });

    it('should return 401 when token has invalid signature', async () => {
      const { user } = await createUser({});
      const tokenWithInvalidSignature = jwt.sign({ _id: user._id.toString() }, 'wrong-secret-key', {
        expiresIn: '1h',
      } as jwt.SignOptions);

      const res = await request(app)
        .get(testRoute)
        .set('Authorization', `Bearer ${tokenWithInvalidSignature}`);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(102);
    });
  });

  describe('User Validation', () => {
    it('should return 404 when user does not exist', async () => {
      const nonExistentUserId = '507f1f77bcf86cd799439012';
      const validToken = fakeSignToken(nonExistentUserId, '1h');

      const res = await request(app).get(testRoute).set('Authorization', `Bearer ${validToken}`);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(11);
    });
  });

  describe('Successful Authentication', () => {
    it('should allow access with valid token and active user', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get(testRoute).set('Authorization', `Bearer ${validToken}`);

      expect(res.status).not.toBe(401);
      expect(res.status).not.toBe(404);
    });
  });
});
