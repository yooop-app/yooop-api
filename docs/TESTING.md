# Testing Guide

Comprehensive guide for testing Yooop API.

---

## Table of Contents

- [Testing Philosophy](#testing-philosophy)
- [Test Setup](#test-setup)
- [Test Structure](#test-structure)
- [Writing Tests](#writing-tests)
- [Test Helpers](#test-helpers)
- [Running Tests](#running-tests)
- [Test Coverage](#test-coverage)
- [Best Practices](#best-practices)
- [Common Patterns](#common-patterns)
- [Troubleshooting](#troubleshooting)

---

## Testing Philosophy

### Goals

1. **Confidence:** Tests should give confidence that code works
2. **Documentation:** Tests serve as living documentation
3. **Regression Prevention:** Catch bugs before they reach production
4. **Fast Feedback:** Tests should run quickly during development

### Test Pyramid

```
        /\
       /  \
      / UI \ ← Few (not implemented)
     /------\
    /  API  \ ← Some (integration tests)
   /----------\
  /    Unit    \ ← Many (controller/middleware tests)
 /--------------\
```

Current focus: API/Integration tests with unit tests for critical paths.

---

## Test Setup

### Test Environment

Tests use a separate test database to avoid polluting development data:

```bash
# Test database
MONGO_URI=mongodb://localhost:27017/yooop_test
```

### Configuration

`src/jest.config.ts`:

```typescript
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/tests/**', '!src/**/*.d.ts'],
};
```

### Global Setup

`src/tests/setup.ts`:

```typescript
import { connectToDatabase, disconnectFromDatabase, dropDatabase } from '../lib/mongodb';

beforeAll(async () => {
  await connectToDatabase();
  await dropDatabase(); // Clean slate for tests
});

afterAll(async () => {
  await dropDatabase();
  await disconnectFromDatabase();
});
```

---

## Test Structure

### Directory Organization

```
tests/
├── setup.ts                    # Global test setup/teardown
├── auth/                       # 7 authentication tests
│   ├── 01_register.test.ts
│   ├── 02_login.test.ts
│   ├── 03_activate.test.ts
│   ├── 04_forgotPassword.test.ts
│   ├── 05_resetPassword.test.ts
│   ├── 06_acceptTerms.test.ts
│   └── 07_refreshToken.test.ts
├── users/                      # 7 user tests
│   ├── 01_getMyProfile.test.ts
│   ├── 02_updateProfile.test.ts
│   ├── 03_deleteProfile.test.ts
│   ├── 04_getAllUsers.test.ts
│   ├── 05_getUserDetails.test.ts
│   ├── 06_getUserExperiences.test.ts
│   └── 07_getUserPosts.test.ts
├── posts/                      # 12 post tests
│   ├── 01_getPosts.test.ts
│   ├── 02_getPostDetails.test.ts
│   ├── 03_createPost.test.ts
│   ├── 04_updatePost.test.ts
│   ├── 05_deletePost.test.ts
│   ├── 06_attendEvent.test.ts
│   ├── 07_commentOnPost.test.ts
│   ├── 08_likePost.test.ts
│   ├── 09_repost.test.ts
│   ├── 10_getLikes.test.ts
│   ├── 11_getReposts.test.ts
│   └── 12_getComments.test.ts
├── experiences/                # 4 experience tests
│   ├── 01_createExperience.test.ts
│   ├── 02_updateExperience.test.ts
│   ├── 03_getExperiences.test.ts
│   └── 04_deleteExperience.test.ts
├── uploads/                    # 1 upload test
│   └── 01_uploadFile.test.ts
├── middlewares/                # 2 middleware tests
│   ├── authMiddleware.test.ts
│   └── errorHandler.test.ts
└── helpers/                    # Test data generators
    ├── userHelper.ts
    ├── postHelper.ts
    ├── experienceHelper.ts
    └── adminHelper.ts
```

### Test File Naming

- **Pattern:** `{number}_{action}.test.ts`
- **Examples:** `01_login.test.ts`, `02_createPost.test.ts`
- **Numbering:** Indicates typical execution order

---

## Writing Tests

### Basic Test Structure

```typescript
import request from 'supertest';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

describe('Feature Name', () => {
  describe('Specific Functionality', () => {
    it('should do something specific', async () => {
      // 1. Arrange - Set up test data
      const { user, token } = await createUser({});

      // 2. Act - Perform action
      const res = await request(app)
        .post('/api/v1/endpoint')
        .set('Authorization', `Bearer ${token}`)
        .send({ data: 'value' });

      // 3. Assert - Verify results
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Expected message');
      expect(res.body.results).toHaveProperty('field');
    });
  });
});
```

### Authentication Test Example

`src/tests/auth/02_login.test.ts`:

```typescript
import request from 'supertest';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

describe('POST /login', () => {
  it('should login successfully with correct credentials', async () => {
    const password = 'TestPassword123';
    const { user } = await createUser({ password });

    const res = await request(app).post('/api/v1/login').send({
      email: user.email,
      password: password,
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.results.email).toBe(user.email);
  });

  it('should return 401 with invalid password', async () => {
    const { user } = await createUser({ password: 'correct' });

    const res = await request(app).post('/api/v1/login').send({
      email: user.email,
      password: 'wrong',
    });

    expect(res.status).toBe(401);
    expect(res.body.errorCode).toBe(6); // INVALID_CREDENTIALS
  });

  it('should return 401 for inactive user', async () => {
    const { user } = await createUser({ isActive: false });

    const res = await request(app).post('/api/v1/login').send({
      email: user.email,
      password: 'password',
    });

    expect(res.status).toBe(401);
  });
});
```

### CRUD Test Example

`src/tests/posts/03_createPost.test.ts`:

```typescript
import request from 'supertest';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

describe('POST /posts', () => {
  it('should create a regular post', async () => {
    const { token } = await createUser({});

    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'post',
        title: 'My First Post',
        content: 'This is the content',
      });

    expect(res.status).toBe(201);
    expect(res.body.results.title).toBe('My First Post');
    expect(res.body.results.type).toBe('post');
  });

  it('should create an event post with required fields', async () => {
    const { token } = await createUser({});

    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'event',
        title: 'Tech Conference',
        content: 'Join us!',
        startDate: '2025-06-01T09:00:00.000Z',
        endDate: '2025-06-03T18:00:00.000Z',
        startTime: '09:00',
        endTime: '18:00',
        eventType: 'On-site',
        locationName: 'San Francisco',
        availableSeats: 100,
      });

    expect(res.status).toBe(201);
    expect(res.body.results.type).toBe('event');
    expect(res.body.results.availableSeats).toBe(100);
  });

  it('should return 406 when event fields are missing', async () => {
    const { token } = await createUser({});

    const res = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'event',
        title: 'Incomplete Event',
        content: 'Missing required fields',
      });

    expect(res.status).toBe(406);
    expect(res.body.errorCode).toBe(3); // NOT_ACCEPTABLE
  });
});
```

### Middleware Test Example

`src/tests/middlewares/authMiddleware.test.ts`:

```typescript
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app';
import { createUser } from '../helpers/userHelper';

describe('Auth Middleware - protect', () => {
  const testRoute = '/posts'; // Any protected route

  function fakeSignToken(userId: string, expiresIn: string = '1h'): string {
    return jwt.sign({ _id: userId }, process.env.JWT_SECRET || 'secret', {
      expiresIn,
    } as jwt.SignOptions);
  }

  it('should return 401 when no authorization header is provided', async () => {
    const res = await request(app).get(testRoute);

    expect(res.status).toBe(401);
    expect(res.body.errorCode).toBe(1); // AUTHORIZATION_TOKEN
  });

  it('should return 401 when token is expired', async () => {
    const { user } = await createUser({});
    const expiredToken = fakeSignToken(user._id.toString(), '-1h');

    const res = await request(app).get(testRoute).set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.errorCode).toBe(101); // TOKEN_EXPIRED
  });

  it('should return 401 when token is malformed', async () => {
    const malformedToken = 'invalid.token.here';

    const res = await request(app).get(testRoute).set('Authorization', `Bearer ${malformedToken}`);

    expect(res.status).toBe(401);
    expect(res.body.errorCode).toBe(100); // INVALID_TOKEN
  });

  it('should allow access with valid token', async () => {
    const { token } = await createUser({});

    const res = await request(app).get(testRoute).set('Authorization', `Bearer ${token}`);

    expect(res.status).not.toBe(401);
  });
});
```

---

## Test Helpers

### User Helper

`src/tests/helpers/userHelper.ts`:

```typescript
import { faker } from '@faker-js/faker';
import { User } from '../../models';
import { signToken } from '../../lib/jwt';
import bcrypt from 'bcrypt';

interface CreateUserOptions {
  email?: string;
  password?: string;
  name?: string;
  isActive?: boolean;
  industry?: string;
  industryRole?: string;
  isAdmin?: boolean;
}

export const createUser = async (options: CreateUserOptions = {}) => {
  const password = options.password || faker.internet.password();
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    email: options.email || faker.internet.email(),
    password: hashedPassword,
    name: options.name || faker.person.fullName(),
    isActive: options.isActive !== undefined ? options.isActive : true,
    industry: options.industry || 'IT',
    industryRole: options.industryRole || 'Software Developer',
    isAdmin: options.isAdmin || false,
    termsAccepted: true,
    termsAcceptedAt: new Date(),
    termsAcceptedVersion: '1.0',
  });

  const token = signToken(user._id.toString());

  return { user, token, password };
};

export const createManyUsers = async (count: number, options: CreateUserOptions = {}) => {
  const users = [];
  for (let i = 0; i < count; i++) {
    const user = await createUser(options);
    users.push(user);
  }
  return users;
};
```

### Post Helper

`src/tests/helpers/postHelper.ts`:

```typescript
import { faker } from '@faker-js/faker';
import { Post } from '../../models';
import { Types } from 'mongoose';

interface CreatePostOptions {
  author: Types.ObjectId;
  type?: 'post' | 'event' | 'job' | 'funding';
  title?: string;
  content?: string;
  availableSeats?: number;
}

export const createPost = async (options: CreatePostOptions) => {
  const basePost = {
    author: options.author,
    type: options.type || 'post',
    title: options.title || faker.lorem.sentence(),
    content: options.content || faker.lorem.paragraphs(2),
  };

  if (options.type === 'event') {
    return await Post.create({
      ...basePost,
      startDate: faker.date.future(),
      endDate: faker.date.future(),
      startTime: '09:00',
      endTime: '17:00',
      eventType: 'On-site',
      locationName: faker.location.city(),
      availableSeats: options.availableSeats || 100,
    });
  }

  return await Post.create(basePost);
};

export const createManyPosts = async (count: number, options: CreatePostOptions) => {
  const posts = [];
  for (let i = 0; i < count; i++) {
    const post = await createPost(options);
    posts.push(post);
  }
  return posts;
};
```

### Experience Helper

`src/tests/helpers/experienceHelper.ts`:

```typescript
import { faker } from '@faker-js/faker';
import { Experience } from '../../models';
import { Types } from 'mongoose';

interface CreateExperienceOptions {
  user: Types.ObjectId;
  currentWorkplace?: boolean;
}

export const createExperience = async (options: CreateExperienceOptions) => {
  return await Experience.create({
    user: options.user,
    title: faker.person.jobTitle(),
    companyName: faker.company.name(),
    locationName: faker.location.city(),
    startDate: faker.date.past(),
    endDate: options.currentWorkplace ? null : faker.date.recent(),
    currentWorkplace: options.currentWorkplace || false,
  });
};

export const createManyExperiences = async (count: number, options: CreateExperienceOptions) => {
  const experiences = [];
  for (let i = 0; i < count; i++) {
    const experience = await createExperience(options);
    experiences.push(experience);
  }
  return experiences;
};
```

---

## Running Tests

### All Tests

```bash
npm test
```

Runs all tests sequentially (`--runInBand`) with 10-second timeout.

### Specific Test File

```bash
npm test -- src/tests/auth/02_login.test.ts
```

### Specific Test Suite

```bash
npm test -- --testNamePattern="POST /login"
```

### Watch Mode

```bash
npm run test:watch
```

Watches for file changes and re-runs affected tests.

### With Coverage

```bash
npm test -- --coverage
```

Generates coverage report in `coverage/` directory.

### Verbose Output

```bash
npm test -- --verbose
```

Shows detailed test results.

---

## Test Coverage

### Coverage Goals

- **Controllers:** 80%+ coverage
- **Middleware:** 90%+ coverage
- **Models:** 70%+ coverage (pre-hooks tested via integration)
- **Overall:** 75%+ coverage

### Viewing Coverage

```bash
# Generate coverage report
npm test -- --coverage

# View HTML report
open coverage/lcov-report/index.html
```

### Coverage Report

```
--------------------|---------|----------|---------|---------|-------------------
File                | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
--------------------|---------|----------|---------|---------|-------------------
All files           |   78.23 |    65.50 |   82.15 |   79.10 |
 controllers        |   85.20 |    72.30 |   88.50 |   86.10 |
 middlewares        |   92.10 |    80.00 |   95.00 |   93.20 |
 models             |   68.50 |    55.20 |   70.00 |   69.30 |
 utils              |   75.00 |    60.00 |   78.00 |   76.50 |
--------------------|---------|----------|---------|---------|-------------------
```

---

## Best Practices

### 1. Test Isolation

Each test should be independent:

```typescript
// Good - Creates own test data
it('should create post', async () => {
  const { token } = await createUser({});
  const res = await request(app)
    .post('/api/v1/posts')
    .set('Authorization', `Bearer ${token}`)
    .send({ ... });
});

// Bad - Relies on previous test data
let sharedToken;
it('should create user', async () => {
  const { token } = await createUser({});
  sharedToken = token; // Don't do this
});
it('should create post', async () => {
  const res = await request(app)
    .post('/api/v1/posts')
    .set('Authorization', `Bearer ${sharedToken}`); // Fragile
});
```

### 2. Descriptive Test Names

```typescript
// Good - Clear what's being tested
it('should return 401 when token is expired', async () => { ... });
it('should prevent user from reposting their own post', async () => { ... });

// Bad - Vague
it('should work', async () => { ... });
it('test login', async () => { ... });
```

### 3. AAA Pattern

**Arrange, Act, Assert:**

```typescript
it('should like post successfully', async () => {
  // Arrange - Set up test data
  const { user, token } = await createUser({});
  const post = await createPost({ author: user._id });

  // Act - Perform the action
  const res = await request(app)
    .post(`/api/v1/posts/${post._id}/likes`)
    .set('Authorization', `Bearer ${token}`);

  // Assert - Verify results
  expect(res.status).toBe(200);
  expect(res.body.message).toBe('Post liked successfully');
});
```

### 4. Test Both Success and Failure

```typescript
describe('DELETE /posts/:postId', () => {
  // Success case
  it('should delete post when user is author', async () => { ... });

  // Failure cases
  it('should return 403 when user is not author', async () => { ... });
  it('should return 404 when post does not exist', async () => { ... });
  it('should return 401 when no auth token provided', async () => { ... });
});
```

### 5. Use Test Helpers

```typescript
// Good - Use helpers
const { user, token } = await createUser({});
const post = await createPost({ author: user._id });

// Bad - Manual creation in every test
const user = await User.create({
  email: 'test@example.com',
  password: 'hashedpassword',
  name: 'Test User',
  // ... 10 more fields
});
```

### 6. Clean Test Data

Tests automatically clean database in setup/teardown:

```typescript
// Global setup
beforeAll(async () => {
  await dropDatabase(); // Clean slate
});

afterAll(async () => {
  await dropDatabase(); // Clean up
});
```

### 7. Test Error Codes

Always verify error codes, not just messages:

```typescript
// Good
expect(res.status).toBe(401);
expect(res.body.errorCode).toBe(101); // TOKEN_EXPIRED

// Bad - Messages can change
expect(res.body.message).toBe('Token has expired');
```

---

## Common Patterns

### Testing Protected Routes

```typescript
it('should require authentication', async () => {
  const res = await request(app).get('/api/v1/profile');

  expect(res.status).toBe(401);
  expect(res.body.errorCode).toBe(1); // AUTHORIZATION_TOKEN
});
```

### Testing Pagination

```typescript
it('should paginate results correctly', async () => {
  const { user } = await createUser({});
  await createManyPosts(25, { author: user._id });

  const res = await request(app)
    .get('/api/v1/posts?skip=10&limit=10')
    .set('Authorization', `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.results).toHaveLength(10);
  expect(res.body.count).toBe(25);
});
```

### Testing Cascading Deletes

```typescript
it('should delete all user data on profile deletion', async () => {
  const { user, token } = await createUser({});
  await createPost({ author: user._id });
  await createExperience({ user: user._id });

  await request(app).delete('/api/v1/profile').set('Authorization', `Bearer ${token}`);

  const posts = await Post.find({ author: user._id });
  const experiences = await Experience.find({ user: user._id });

  expect(posts).toHaveLength(0);
  expect(experiences).toHaveLength(0);
});
```

### Testing Validation

```typescript
it('should validate required fields', async () => {
  const { token } = await createUser({});

  const res = await request(app)
    .post('/api/v1/posts')
    .set('Authorization', `Bearer ${token}`)
    .send({
      // Missing required fields
      type: 'post',
    });

  expect(res.status).toBe(406);
  expect(res.body.errorCode).toBe(3); // NOT_ACCEPTABLE
  expect(res.body.message).toContain('required');
});
```

---

## Troubleshooting

### Tests Hang

**Problem:** Tests never complete

**Solution:**

```bash
# Check for open connections
# Ensure all database connections are closed
# Check afterAll hooks

# Add timeout
jest.setTimeout(10000);
```

### Database Errors

**Problem:** `MongoServerError` during tests

**Solution:**

```bash
# Ensure test database is clean
mongosh yooop_test --eval "db.dropDatabase()"

# Check MongoDB is running
brew services list | grep mongodb

# Verify .env.test has correct URI
MONGO_URI=mongodb://localhost:27017/yooop_test
```

### Token Errors

**Problem:** JWT verification fails in tests

**Solution:**

```typescript
// Ensure JWT_SECRET is same in .env and .env.test
JWT_SECRET = test_secret;

// Or set in test file
process.env.JWT_SECRET = 'test_secret';
```

### Slow Tests

**Problem:** Tests take too long

**Solution:**

```typescript
// Reduce bcrypt rounds in test environment
const saltRounds = process.env.NODE_ENV === 'test' ? 1 : 10;

// Use test-specific lighter operations
// Mock external services (email, file upload)
```

### Random Failures

**Problem:** Tests pass sometimes, fail others

**Solution:**

```bash
# Run tests sequentially
npm test -- --runInBand

# Check for shared state between tests
# Ensure each test creates its own data
```

---

## Continuous Integration

### GitHub Actions Example

`.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      mongodb:
        image: mongo:6
        ports:
          - 27017:27017

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'

      - name: Install dependencies
        run: npm install

      - name: Run tests
        run: npm test
        env:
          MONGO_URI: mongodb://localhost:27017/yooop_test
          JWT_SECRET: test_secret
          NODE_ENV: test

      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

---

## Summary

**Current Test Suite:**

- ✅ 33 test suites
- ✅ 150+ individual tests
- ✅ ~78% code coverage
- ✅ All critical paths tested
- ✅ Comprehensive error handling tests
- ✅ Authentication & authorization tests
- ✅ CRUD operation tests

**Next Steps:**

- Add integration tests for complex workflows
- Add performance tests
- Add load tests
- Increase coverage to 85%+
