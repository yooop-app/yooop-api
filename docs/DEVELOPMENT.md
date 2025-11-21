# Development Guide

Complete guide for developing and contributing to Yooop API.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Structure](#code-structure)
- [Adding New Features](#adding-new-features)
- [Database Operations](#database-operations)
- [Testing](#testing)
- [Debugging](#debugging)
- [Code Quality](#code-quality)
- [Git Workflow](#git-workflow)
- [Common Tasks](#common-tasks)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

- **Node.js:** >= 22.17.0
- **npm:** >= 9.0.0 (comes with Node.js)
- **MongoDB:** >= 6.0 (running locally or cloud instance)
- **Git:** Latest version

### Optional Tools

- **MongoDB Compass:** GUI for MongoDB
- **Postman/Insomnia:** API testing
- **VS Code:** Recommended IDE with extensions:
  - ESLint
  - Prettier
  - TypeScript and JavaScript
  - MongoDB for VS Code

---

## Getting Started

### 1. Clone Repository

```bash
git clone <repository-url>
cd yooop-api
```

### 2. Install Dependencies

```bash
npm install
```

This installs:

- Production dependencies (21 packages)
- Development dependencies (19 packages)

### 3. Configure Environment

Create `.env` file in project root:

```bash
# Database
MONGO_URI=mongodb://localhost:27017/yooop_dev

# Server
PORT=3000
NODE_ENV=development

# Authentication
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Email (SendGrid)
SENDGRID_API_KEY=SG.your_sendgrid_api_key
EMAIL_FROM=noreply@yourdomain.com

# URLs
WEB_URL=http://localhost:3000
API_URL=http://localhost:3000

# DigitalOcean Spaces (S3-compatible storage)
DO_SPACES_KEY=your_digitalocean_spaces_key
DO_SPACES_SECRET=your_digitalocean_spaces_secret
DO_SPACES_REGION=nyc3
DO_SPACES_ENDPOINT=nyc3.digitaloceanspaces.com
DO_SPACES_BUCKET_NAME=your-bucket-name

# Terms Version
CURRENT_TERMS_VERSION=1.0
```

### 4. Start MongoDB

#### Local MongoDB

```bash
# macOS (via Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

#### Verify MongoDB is Running

```bash
mongosh
# Should connect successfully
```

### 5. Start Development Server

```bash
npm run dev
```

Server starts at `http://localhost:3000` with hot reload enabled.

### 6. Verify Installation

Visit `http://localhost:3000/api-docs` to see Swagger API documentation.

Test health endpoint:

```bash
curl http://localhost:3000/api/v1/
```

---

## Development Workflow

### Daily Development

1. **Pull Latest Changes**

   ```bash
   git checkout development
   git pull origin development
   ```

2. **Create Feature Branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Start Development Server**

   ```bash
   npm run dev
   ```

4. **Make Changes**
   - Write code
   - Test manually via Postman/Insomnia
   - Write/update tests
   - Run tests: `npm test`

5. **Commit Changes**

   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

   - Husky runs pre-commit hooks (lint, format)

6. **Push & Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

---

## Code Structure

### Project Organization

```
src/
├── controllers/    # Request handlers (business logic)
├── models/         # Database schemas (Mongoose)
├── routes/         # Route definitions
├── middlewares/    # Express middleware
├── validators/     # Request validation (Joi)
├── lib/            # External service clients
├── utils/          # Utility functions
├── constants/      # Application constants
├── types/          # TypeScript type definitions
├── docs/           # Swagger documentation
├── public/         # Static files
└── tests/          # Test suites
```

### Module Pattern

Each feature typically has:

- **Model:** `src/models/{entity}.model.ts`
- **Controller:** `src/controllers/{entity}Controller.ts`
- **Routes:** `src/routes/{entity}Routes.ts`
- **Validators:** `src/validators/{entity}Validators.ts`
- **Tests:** `src/tests/{entity}/`

---

## Adding New Features

### Example: Adding a "Notification" Feature

#### 1. Create Model

`src/models/notification.model.ts`:

```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  user: mongoose.Types.ObjectId;
  type: 'like' | 'comment' | 'repost' | 'follow';
  message: string;
  read: boolean;
  relatedPost?: mongoose.Types.ObjectId;
  relatedUser?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['like', 'comment', 'repost', 'follow'],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
    relatedPost: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
    },
    relatedUser: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
```

Export in `src/models/index.ts`:

```typescript
export { Notification, INotification } from './notification.model';
```

#### 2. Create Controller

`src/controllers/notificationController.ts`:

```typescript
import { Request, Response } from 'express';
import { Notification } from '../models';
import { CustomError } from '../utils/CustomError';

export const getMyNotifications = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const skip = parseInt(req.query.skip as string) || 0;
  const limit = parseInt(req.query.limit as string) || 20;

  const notifications = await Notification.find({ user: userId })
    .populate('relatedUser', 'name avatarUrl')
    .populate('relatedPost', 'title')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const count = await Notification.countDocuments({ user: userId });

  return res.status(200).json({
    message: 'Notifications retrieved successfully',
    results: notifications,
    count,
  });
};

export const markAsRead = async (req: Request, res: Response) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new CustomError('NOT_FOUND', 'Notification not found');
  }

  if (notification.user.toString() !== userId.toString()) {
    throw new CustomError('FORBIDDEN', 'Not your notification');
  }

  notification.read = true;
  await notification.save();

  return res.status(200).json({
    message: 'Notification marked as read',
    results: notification,
  });
};

export const markAllAsRead = async (req: Request, res: Response) => {
  const userId = req.user._id;

  await Notification.updateMany({ user: userId, read: false }, { $set: { read: true } });

  return res.status(200).json({
    message: 'All notifications marked as read',
  });
};
```

#### 3. Create Validators

`src/validators/notificationValidators.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { CustomError } from '../utils/CustomError';

export const validateNotificationId = (req: Request, res: Response, next: NextFunction) => {
  const schema = Joi.object({
    notificationId: Joi.string().length(24).hex().required(),
  });

  const { error } = schema.validate(req.params);
  if (error) {
    throw new CustomError('NOT_ACCEPTABLE', error.message);
  }

  next();
};
```

#### 4. Create Routes

`src/routes/notificationRoutes.ts`:

```typescript
import { Router } from 'express';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
} from '../controllers/notificationController';
import { protect } from '../middlewares/authMiddleware';
import { asyncHandler } from '../middlewares/asyncHandler';
import { validateNotificationId } from '../validators/notificationValidators';

const router = Router();

router.get('/notifications', protect, asyncHandler(getMyNotifications));
router.patch('/notifications/read-all', protect, asyncHandler(markAllAsRead));
router.patch(
  '/notifications/:notificationId/read',
  protect,
  validateNotificationId,
  asyncHandler(markAsRead),
);

export default router;
```

#### 5. Register Routes

`src/app.ts`:

```typescript
import notificationRoutes from './routes/notificationRoutes';

// Add with other routes
app.use('/api/v1', notificationRoutes);
```

#### 6. Write Tests

`src/tests/notifications/01_getNotifications.test.ts`:

```typescript
import request from 'supertest';
import app from '../../app';
import { createUser } from '../helpers/userHelper';
import { Notification } from '../../models';

describe('GET /notifications', () => {
  it('should get user notifications', async () => {
    const { user, token } = await createUser({});

    // Create test notification
    await Notification.create({
      user: user._id,
      type: 'like',
      message: 'Someone liked your post',
      read: false,
    });

    const res = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(1);
    expect(res.body.count).toBe(1);
  });
});
```

#### 7. Document API

`src/docs/notificationPaths.ts`:

```typescript
export const notificationPaths = {
  '/api/v1/notifications': {
    get: {
      summary: 'Get my notifications',
      tags: ['Notifications'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'skip',
          in: 'query',
          schema: { type: 'integer' },
        },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer' },
        },
      ],
      responses: {
        200: {
          description: 'Success',
        },
      },
    },
  },
};
```

Add to `src/docs/swagger.ts`.

---

## Database Operations

### Common Mongoose Patterns

#### Create

```typescript
const user = await User.create({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'hashedpassword',
});
```

#### Find One

```typescript
const user = await User.findById(userId);
const user = await User.findOne({ email: 'john@example.com' });
```

#### Find Many

```typescript
const users = await User.find({ industry: 'IT' }).skip(0).limit(10).sort({ createdAt: -1 });
```

#### Update

```typescript
const user = await User.findByIdAndUpdate(
  userId,
  { name: 'New Name' },
  { new: true }, // Return updated document
);
```

#### Delete

```typescript
await User.findByIdAndDelete(userId);
```

#### Population

```typescript
const post = await Post.findById(postId)
  .populate('author', 'name email avatarUrl')
  .populate('comments');
```

#### Aggregation

```typescript
const stats = await Post.aggregate([
  { $match: { author: userId } },
  { $group: { _id: '$type', count: { $sum: 1 } } },
]);
```

### Database Migrations

Currently not implemented. For schema changes:

1. Update model definition
2. Write migration script if needed
3. Test in development
4. Apply to production database

---

## Testing

See [TESTING.md](./TESTING.md) for comprehensive testing guide.

### Quick Test Commands

```bash
# Run all tests
npm test

# Run specific test file
npm test -- src/tests/auth/01_login.test.ts

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

---

## Debugging

### VS Code Debug Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Server",
      "runtimeArgs": ["-r", "ts-node/register"],
      "args": ["${workspaceFolder}/src/index.ts"],
      "env": {
        "NODE_ENV": "development"
      },
      "sourceMaps": true,
      "cwd": "${workspaceFolder}",
      "protocol": "inspector"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Tests",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand", "--config", "src/jest.config.ts"],
      "cwd": "${workspaceFolder}",
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

### Console Logging

```typescript
// Development logging
console.log('Debug:', variable);
console.error('Error:', error);

// Use in controllers for debugging
export const myController = async (req: Request, res: Response) => {
  console.log('Request body:', req.body);
  console.log('User:', req.user);
  // ... rest of code
};
```

### MongoDB Queries

```typescript
// Log generated queries
mongoose.set('debug', true);

// In controller
const query = User.find({ industry: 'IT' });
console.log('Query:', query.getQuery());
```

---

## Code Quality

### Linting

```bash
# Run ESLint
npm run lint

# Fix auto-fixable issues
npm run lint:fix
```

ESLint configuration in `.eslintrc.json`:

- TypeScript parser
- Prettier integration
- Import plugin

### Formatting

```bash
# Format all files
npm run format

# Check formatting
npm run format:check
```

Prettier configuration in `.prettierrc`:

- 2 spaces indentation
- Single quotes
- Trailing commas
- Line width: 100

### Pre-commit Hooks

Husky + lint-staged automatically:

1. Lint staged files
2. Format staged files
3. Prevent commit if errors

### Type Checking

```bash
# Check TypeScript types without compiling
npx tsc --noEmit
```

---

## Git Workflow

### Branch Strategy

- `main` - Production-ready code
- `development` - Active development
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Urgent production fixes

### Commit Messages

Follow conventional commits:

```
feat: add notification system
fix: resolve token expiration bug
docs: update API documentation
test: add tests for auth controller
refactor: simplify error handling
chore: update dependencies
```

### Creating Pull Requests

1. Ensure tests pass: `npm test`
2. Ensure linting passes: `npm run lint`
3. Update documentation if needed
4. Create PR to `development` branch
5. Wait for code review
6. Address feedback
7. Merge once approved

---

## Common Tasks

### Add New Error Type

1. **Add to error constants** (`src/constants/errorConstants.ts`):

   ```typescript
   RESOURCE_LOCKED: {
     name: 'RESOURCE_LOCKED',
     defaultMessage: 'Resource is locked',
     status: 423,
     errorCode: 12,
   },
   ```

2. **Update TypeScript type:**

   ```typescript
   export type ErrorKey = keyof typeof ERROR_CONSTANTS;
   ```

3. **Use in code:**
   ```typescript
   throw new CustomError('RESOURCE_LOCKED', 'Post is locked');
   ```

### Add New Middleware

1. **Create middleware file** (`src/middlewares/rateLimitMiddleware.ts`):

   ```typescript
   import { Request, Response, NextFunction } from 'express';

   export const rateLimit = (req: Request, res: Response, next: NextFunction) => {
     // Rate limiting logic
     next();
   };
   ```

2. **Apply to routes:**
   ```typescript
   router.post('/login', rateLimit, asyncHandler(login));
   ```

### Add Environment Variable

1. **Add to `.env` file:**

   ```bash
   NEW_VARIABLE=value
   ```

2. **Add to `src/config/environments.ts`:**

   ```typescript
   export const ENV = {
     // ... existing vars
     NEW_VARIABLE: process.env.NEW_VARIABLE || 'default',
   };
   ```

3. **Use in code:**

   ```typescript
   import { ENV } from '../config/environments';

   const value = ENV.NEW_VARIABLE;
   ```

### Add Validation Schema

1. **Create validator** (`src/validators/myValidators.ts`):

   ```typescript
   export const validateMyRequest = (req: Request, res: Response, next: NextFunction) => {
     const schema = Joi.object({
       field1: Joi.string().required(),
       field2: Joi.number().min(0).max(100),
     });

     const { error } = schema.validate(req.body);
     if (error) {
       throw new CustomError('NOT_ACCEPTABLE', error.message);
     }

     next();
   };
   ```

2. **Apply to route:**
   ```typescript
   router.post('/endpoint', protect, validateMyRequest, asyncHandler(controller));
   ```

---

## Troubleshooting

### MongoDB Connection Issues

**Problem:** `MongoServerError: connect ECONNREFUSED`

**Solution:**

```bash
# Check if MongoDB is running
brew services list | grep mongodb

# Start MongoDB
brew services start mongodb-community

# Check connection
mongosh
```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solution:**

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port in .env
PORT=3001
```

### JWT Token Invalid

**Problem:** `JWT token is invalid` errors in tests

**Solution:**

```typescript
// Ensure JWT_SECRET matches in .env and .env.test
JWT_SECRET = same_secret_in_both_files;
```

### TypeScript Compilation Errors

**Problem:** Type errors after pulling latest code

**Solution:**

```bash
# Clean build
rm -rf dist/

# Reinstall dependencies
rm -rf node_modules/
npm install

# Check types
npx tsc --noEmit
```

### Tests Failing

**Problem:** Tests fail with database errors

**Solution:**

```bash
# Ensure test database is clean
mongosh yooop_test --eval "db.dropDatabase()"

# Run tests again
npm test
```

### SendGrid/Email Errors

**Problem:** Email sending fails in development

**Solution:**

```typescript
// Emails are skipped in test environment
// For development, ensure SENDGRID_API_KEY is valid
// Or mock email sending:

if (ENV.NODE_ENV === 'development') {
  console.log('Would send email to:', email);
  return;
}
```

### File Upload Errors

**Problem:** File upload fails

**Solution:**

```bash
# Check DigitalOcean Spaces credentials
# Verify bucket exists
# Check file size (max 10MB)

# For development, mock uploads:
if (ENV.NODE_ENV === 'development') {
  return 'https://mock-url.com/file.jpg';
}
```

---

## Development Tools

### Recommended VS Code Extensions

- **ESLint** - `dbaeumer.vscode-eslint`
- **Prettier** - `esbenp.prettier-vscode`
- **TypeScript** - Built-in
- **MongoDB** - `mongodb.mongodb-vscode`
- **Thunder Client** - `rangav.vscode-thunder-client` (API testing)
- **GitLens** - `eamodio.gitlens`

### Postman Collection

Create Postman collection for API testing:

1. Import OpenAPI spec from `/api-docs`
2. Set environment variables (token, baseUrl)
3. Create requests for each endpoint
4. Share collection with team

### MongoDB Compass

Connect to local database:

```
mongodb://localhost:27017/yooop_dev
```

Use for:

- Browsing collections
- Running queries
- Viewing indexes
- Database stats

---

## Performance Tips

### Database Queries

```typescript
// Bad - N+1 query problem
const posts = await Post.find({});
for (const post of posts) {
  post.author = await User.findById(post.author);
}

// Good - Use populate
const posts = await Post.find({}).populate('author', 'name avatarUrl');
```

### Pagination

```typescript
// Always use skip/limit for large datasets
const posts = await Post.find({}).skip(skip).limit(limit).sort({ createdAt: -1 });
```

### Indexes

```typescript
// Create indexes for frequently queried fields
UserSchema.index({ email: 1 }, { unique: true });
PostSchema.index({ author: 1, createdAt: -1 });
```

---

## Next Steps

- Read [TESTING.md](./TESTING.md) for testing guide
- Read [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment guide
- Read [API.md](./API.md) for complete API reference
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for architecture details
