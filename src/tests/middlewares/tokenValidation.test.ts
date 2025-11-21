import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

/**
 * Comprehensive test suite for token validation across multiple routes.
 * This ensures that all protected endpoints return proper error codes (401, 403, 404)
 * and NEVER return 500 errors for token-related issues.
 */
describe('Token Validation Across Multiple Routes', () => {
  // Test multiple routes with different HTTP methods
  const protectedRoutes = [
    { method: 'get', path: '/posts', description: 'GET /posts' },
    { method: 'get', path: '/profile', description: 'GET /profile' },
    { method: 'get', path: '/users', description: 'GET /users' },
    { method: 'post', path: '/posts', description: 'POST /posts', body: { content: 'test' } },
    { method: 'patch', path: '/profile', description: 'PATCH /profile', body: { bio: 'test' } },
    { method: 'get', path: '/experiences', description: 'GET /experiences' },
  ];

  function fakeSignToken(userId: string, expiresIn: string = '1h', secret?: string): string {
    return jwt.sign({ _id: userId }, secret || process.env.JWT_SECRET || 'secret', {
      expiresIn,
    } as jwt.SignOptions);
  }

  describe('No Authorization Header', () => {
    it.each(protectedRoutes)(
      'should return 401 with errorCode 1 for $description when no auth header is provided',
      async ({ method, path, body }) => {
        const req = (request(app) as any)[method](path);
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        expect(res.body.errorCode).toBe(1);
        expect(res.body.message).toBe('No authorization token was found');
        // Ensure it's NOT a 500 error
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Missing Bearer Prefix', () => {
    it.each(protectedRoutes)(
      'should return 401 with errorCode 1 for $description when Bearer prefix is missing',
      async ({ method, path, body }) => {
        const req = (request(app) as any)[method](path).set('Authorization', 'InvalidToken123');
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        expect(res.body.errorCode).toBe(1);
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Empty Bearer Token', () => {
    it.each(protectedRoutes)(
      'should return 401 for $description when Bearer token is empty',
      async ({ method, path, body }) => {
        const req = (request(app) as any)[method](path).set('Authorization', 'Bearer ');
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        expect([1, 100, 102]).toContain(res.body.errorCode);
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Malformed Token', () => {
    const malformedTokens = [
      {
        token: 'not.a.valid.jwt.token',
        description: 'completely invalid format',
      },
      {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature',
        description: 'invalid payload and signature',
      },
      {
        token: 'random_string_123',
        description: 'random string',
      },
      {
        token: '{"_id": "123"}',
        description: 'plain JSON object',
      },
    ];

    it.each(protectedRoutes)(
      'should return 401 with errorCode 100 or 102 for $description with malformed token',
      async ({ method, path, body }) => {
        const req = (request(app) as any)
          [method](path)
          .set('Authorization', `Bearer ${malformedTokens[0].token}`);
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        // Could be JWT_MALFORMED (102) or INVALID_TOKEN (100)
        expect([100, 102]).toContain(res.body.errorCode);
        expect(res.status).not.toBe(500);
      },
    );

    it('should test all malformed token types on GET /posts', async () => {
      for (const { token, description } of malformedTokens) {
        const res = await request(app).get('/posts').set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(401);
        expect([100, 102]).toContain(res.body.errorCode);
        expect(res.status).not.toBe(500);
      }
    });
  });

  describe('Expired Token', () => {
    it.each(protectedRoutes)(
      'should return 401 with errorCode 101 for $description when token is expired',
      async ({ method, path, body }) => {
        const { user } = await createUser({});
        const expiredToken = fakeSignToken(user._id.toString(), '-1h');

        const req = (request(app) as any)
          [method](path)
          .set('Authorization', `Bearer ${expiredToken}`);
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        expect(res.body.errorCode).toBe(101);
        expect(res.body.message).toBe('Token has expired');
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Invalid Signature', () => {
    it.each(protectedRoutes)(
      'should return 401 with errorCode 102 for $description when token has invalid signature',
      async ({ method, path, body }) => {
        const { user } = await createUser({});
        const tokenWithInvalidSignature = fakeSignToken(user._id.toString(), '1h', 'wrong-secret');

        const req = (request(app) as any)
          [method](path)
          .set('Authorization', `Bearer ${tokenWithInvalidSignature}`);
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        expect(res.body.errorCode).toBe(102);
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Non-existent User', () => {
    it.each(protectedRoutes)(
      'should return 401 with errorCode 11 for $description when user does not exist',
      async ({ method, path, body }) => {
        // Use a valid MongoDB ObjectId format that doesn't exist
        const nonExistentUserId = '507f1f77bcf86cd799439011';
        const validToken = fakeSignToken(nonExistentUserId, '1h');

        const req = (request(app) as any)
          [method](path)
          .set('Authorization', `Bearer ${validToken}`);
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        expect(res.body.errorCode).toBe(11);
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Token with Invalid User ID Format', () => {
    it.each(protectedRoutes)(
      'should return 401 for $description when token contains invalid user ID',
      async ({ method, path, body }) => {
        // Create token with invalid MongoDB ObjectId
        const invalidUserId = 'not-a-valid-mongo-id';
        const tokenWithInvalidId = fakeSignToken(invalidUserId, '1h');

        const req = (request(app) as any)
          [method](path)
          .set('Authorization', `Bearer ${tokenWithInvalidId}`);
        if (body) req.send(body);

        const res = await req;

        expect(res.status).toBe(401);
        // Should be USER_NOT_FOUND or INVALID_TOKEN
        expect([11, 100]).toContain(res.body.errorCode);
        expect(res.status).not.toBe(500);
      },
    );
  });

  describe('Token with Missing _id Claim', () => {
    it('should return 401 when token is missing _id claim', async () => {
      // Create a token without the _id field
      const tokenWithoutId = jwt.sign({ username: 'test' }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '1h',
      } as jwt.SignOptions);

      const res = await request(app).get('/posts').set('Authorization', `Bearer ${tokenWithoutId}`);

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Case Sensitivity', () => {
    it('should reject lowercase "bearer" prefix', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/posts').set('Authorization', `bearer ${validToken}`);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(1);
      expect(res.status).not.toBe(500);
    });

    it('should reject mixed case "BeArEr" prefix', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/posts').set('Authorization', `BeArEr ${validToken}`);

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe(1);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Multiple Spaces in Authorization Header', () => {
    it('should handle multiple spaces after Bearer', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/posts').set('Authorization', `Bearer  ${validToken}`); // Two spaces

      expect(res.status).toBe(401);
      expect(res.status).not.toBe(500);
    });
  });

  describe('Valid Token - Sanity Check', () => {
    it('should allow access with valid token', async () => {
      const { user } = await createUser({});
      const validToken = fakeSignToken(user._id.toString(), '1h');

      const res = await request(app).get('/posts').set('Authorization', `Bearer ${validToken}`);

      // Should NOT be 401 or 500
      expect(res.status).not.toBe(401);
      expect(res.status).not.toBe(500);
      expect([200, 400]).toContain(res.status); // 200 or 400 (validation error) is acceptable
    });
  });

  describe('Ensure No 500 Errors - Summary Test', () => {
    it('should NEVER return 500 for any token-related issue', async () => {
      const { user } = await createUser({});
      const testCases = [
        { name: 'no token', headers: {} },
        { name: 'missing Bearer', headers: { Authorization: 'token123' } },
        {
          name: 'expired token',
          headers: { Authorization: `Bearer ${fakeSignToken(user._id.toString(), '-1h')}` },
        },
        {
          name: 'invalid signature',
          headers: { Authorization: `Bearer ${fakeSignToken(user._id.toString(), '1h', 'wrong')}` },
        },
        { name: 'malformed token', headers: { Authorization: 'Bearer invalid.token.here' } },
        { name: 'empty bearer', headers: { Authorization: 'Bearer ' } },
      ];

      for (const testCase of testCases) {
        const res = await request(app).get('/posts').set(testCase.headers);

        expect(res.status).not.toBe(500);
        expect([400, 401, 403, 404]).toContain(res.status);
      }
    });
  });
});
