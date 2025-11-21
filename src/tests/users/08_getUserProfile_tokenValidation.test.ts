import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

/**
 * Focused test suite for GET /profile endpoint with various token scenarios.
 * This shows exactly what error messages and status codes end users receive.
 */
describe('GET /profile - Token Validation', () => {
  function fakeSignToken(userId: string, expiresIn: string = '1h', secret?: string): string {
    return jwt.sign({ _id: userId }, secret || process.env.JWT_SECRET || 'secret', {
      expiresIn,
    } as jwt.SignOptions);
  }

  describe('Scenario 1: No Token Provided', () => {
    it('should return 401 with clear error message when no authorization header', async () => {
      const res = await request(app).get('/profile');

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
      expect(res.body).toMatchObject({
        errorCode: 1,
        message: 'No authorization token was found',
      });
    });
  });

  describe('Scenario 2: Expired Token', () => {
    it('should return 401 with TOKEN_EXPIRED error when token is expired', async () => {
      const { user } = await createUser({});
      const expiredToken = fakeSignToken(user._id.toString(), '-1h');

      const res = await request(app).get('/profile').set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
      expect(res.body).toMatchObject({
        errorCode: 101,
        message: 'Token has expired',
      });
    });
  });

  describe('Scenario 3: Malformed Token', () => {
    it('should return 401 with JWT_MALFORMED error for completely invalid token', async () => {
      const malformedToken = 'this.is.not.a.valid.jwt';

      const res = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${malformedToken}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
      expect([100, 102]).toContain(res.body.errorCode);
    });

    it('should return 401 for random string as token', async () => {
      const res = await request(app).get('/profile').set('Authorization', 'Bearer randomstring123');

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });

    it('should return 401 for partial JWT structure', async () => {
      const partialToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid';

      const res = await request(app).get('/profile').set('Authorization', `Bearer ${partialToken}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Scenario 4: Invalid Signature', () => {
    it('should return 401 with JWT_MALFORMED when token signed with wrong secret', async () => {
      const { user } = await createUser({});
      const tokenWithWrongSecret = fakeSignToken(user._id.toString(), '1h', 'wrong-secret-key');

      const res = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${tokenWithWrongSecret}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
      expect(res.body).toMatchObject({
        errorCode: 102,
        message: 'Malformed JWT token',
      });
    });
  });

  describe('Scenario 5: User Not Found', () => {
    it('should return 401 with USER_NOT_FOUND when user does not exist', async () => {
      // Valid token format but user doesn't exist in database
      const nonExistentUserId = '507f1f77bcf86cd799439011';
      const validToken = fakeSignToken(nonExistentUserId, '1h');

      const res = await request(app).get('/profile').set('Authorization', `Bearer ${validToken}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
      expect(res.body).toMatchObject({
        errorCode: 11,
        message: 'User not found',
      });
    });
  });

  describe('Scenario 6: Missing Bearer Prefix', () => {
    it('should return 401 when Bearer prefix is missing', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/profile').set('Authorization', validToken);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
      expect(res.body).toMatchObject({
        errorCode: 1,
      });
    });

    it('should return 401 for lowercase "bearer"', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/profile').set('Authorization', `bearer ${validToken}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Scenario 7: Empty or Whitespace Token', () => {
    it('should return 401 when token is empty', async () => {
      const res = await request(app).get('/profile').set('Authorization', 'Bearer ');

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });

    it('should return 401 when token is only whitespace', async () => {
      const res = await request(app).get('/profile').set('Authorization', 'Bearer    ');

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Scenario 8: Token with Invalid Claims', () => {
    it('should return 401 when token is missing _id claim', async () => {
      // Token without the required _id field
      const tokenWithoutId = jwt.sign(
        { username: 'testuser' },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '1h' } as jwt.SignOptions,
      );

      const res = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${tokenWithoutId}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });

    it('should return 401 when _id is null', async () => {
      const tokenWithNullId = jwt.sign({ _id: null }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '1h',
      } as jwt.SignOptions);

      const res = await request(app)
        .get('/profile')
        .set('Authorization', `Bearer ${tokenWithNullId}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Scenario 9: Valid Token - Sanity Check', () => {
    it('should return 200 and user profile with valid token', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/profile').set('Authorization', `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.status).not.toBe(500);
      expect(res.body.results).toHaveProperty('_id');
      expect(res.body.results._id).toBe(user._id.toString());
    });
  });

  describe('Summary: Ensure No 500 Errors Ever Occur', () => {
    it('should never return 500 for any token-related issue', async () => {
      const { user } = await createUser({});

      const testScenarios = [
        { name: 'No token', auth: null },
        { name: 'Empty Bearer', auth: 'Bearer ' },
        { name: 'Missing Bearer prefix', auth: 'some-token' },
        { name: 'Malformed token', auth: 'Bearer invalid.token' },
        { name: 'Expired token', auth: `Bearer ${fakeSignToken(user._id.toString(), '-1h')}` },
        {
          name: 'Wrong secret',
          auth: `Bearer ${fakeSignToken(user._id.toString(), '1h', 'wrong')}`,
        },
        { name: 'Random string', auth: 'Bearer abc123xyz' },
      ];

      const results: Array<{
        scenario: string;
        status: number;
        errorCode: number;
        message: string;
      }> = [];

      for (const scenario of testScenarios) {
        const req = request(app).get('/profile');
        if (scenario.auth) {
          req.set('Authorization', scenario.auth);
        }
        const res = await req;

        results.push({
          scenario: scenario.name,
          status: res.status,
          errorCode: res.body.errorCode,
          message: res.body.message,
        });

        // Most important assertion: NEVER 500
        expect(res.status).not.toBe(500);
        // Should be 401 for auth issues
        expect(res.status).toBe(401);
      }
    });
  });
});
