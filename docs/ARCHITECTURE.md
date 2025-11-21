# Architecture Guide

This document describes the architecture, design patterns, and code organization of Yooop API.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Design Patterns](#design-patterns)
- [Request Flow](#request-flow)
- [Directory Structure](#directory-structure)
- [Database Design](#database-design)
- [Error Handling](#error-handling)
- [Authentication & Authorization](#authentication--authorization)
- [File Upload System](#file-upload-system)
- [Email System](#email-system)
- [Code Conventions](#code-conventions)

---

## Architecture Overview

Yooop API follows a **layered MVC (Model-View-Controller)** architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                         Client                              │
│                    (Web/Mobile App)                         │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP Request (JSON)
                         │ Authorization: Bearer <token>
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    Express Server                           │
│                  (Routes & Middleware)                      │
├─────────────────────────────────────────────────────────────┤
│  1. CORS Middleware                                         │
│  2. JSON Body Parser                                        │
│  3. Authentication Middleware (protect)                     │
│  4. Validation Middleware (Joi)                             │
│  5. Controller                                              │
│  6. Error Handler Middleware                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    Controller Layer                         │
│           (Business Logic & Request Handling)               │
├─────────────────────────────────────────────────────────────┤
│  - Extract request data                                     │
│  - Call model methods                                       │
│  - Format response                                          │
│  - Throw errors if needed                                   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                     Model Layer                             │
│              (Mongoose Schemas & ODM)                       │
├─────────────────────────────────────────────────────────────┤
│  - Define data structure                                    │
│  - Handle database queries                                  │
│  - Pre/post hooks                                           │
│  - Relationships & population                               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                   MongoDB Database                          │
│          (Document Store - NoSQL)                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                 External Services                           │
├─────────────────────────────────────────────────────────────┤
│  - SendGrid (Email delivery)                                │
│  - DigitalOcean Spaces (S3-compatible file storage)         │
└─────────────────────────────────────────────────────────────┘
```

---

## Design Patterns

### 1. MVC Pattern

**Model:** Mongoose schemas define data structure and database operations

- Location: `src/models/`
- Examples: `user.model.ts`, `post.model.ts`, `comment.model.ts`

**View:** JSON responses (no traditional views, API-only)

- Standardized response format across all endpoints

**Controller:** Request handlers that orchestrate business logic

- Location: `src/controllers/`
- Examples: `authController.ts`, `userController.ts`, `postController.ts`

### 2. Middleware Chain Pattern

Requests pass through a chain of middleware functions:

```typescript
router.post(
  '/posts',
  protect, // 1. Auth middleware
  validateCreatePost, // 2. Validation middleware
  asyncHandler(createPost), // 3. Async wrapper → Controller
);
```

Each middleware can:

- Modify request/response objects
- Execute code before controller
- End request-response cycle
- Call next middleware

### 3. Repository Pattern (via Mongoose)

Models act as repositories for database operations:

```typescript
// Create
const user = await User.create({ name, email, password });

// Read
const user = await User.findById(userId);
const users = await User.find({ industry: 'IT' });

// Update
const user = await User.findByIdAndUpdate(userId, { name: 'New Name' });

// Delete
await User.findByIdAndDelete(userId);

// Complex queries
const posts = await Post.find({ author: userId })
  .populate('author', 'name avatarUrl')
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 });
```

### 4. Dependency Injection Pattern

External services are initialized once and imported where needed:

```typescript
// src/lib/mongodb.ts
export const connectToDatabase = async () => { ... };

// src/lib/jwt.ts
export const signToken = (userId: string) => { ... };
export const verifyToken = (token: string) => { ... };

// src/lib/spacesClient.ts
export const s3Client = new S3Client({ ... });
```

### 5. Error-First Pattern

All errors are caught and handled consistently:

```typescript
// Controllers throw errors
if (!user) {
  throw new CustomError('NOT_FOUND', 'User not found');
}

// asyncHandler catches async errors
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// errorHandler middleware formats response
export const errorHandler = (err, req, res, next) => {
  if (err instanceof CustomError) {
    return res.status(err.status).json({
      errorCode: err.errorCode,
      message: err.message,
      timestamp: err.timestamp,
    });
  }
  // Handle other errors...
};
```

### 6. Factory Pattern

Helper functions generate test data and common objects:

```typescript
// Test helpers
export const createUser = async (options) => {
  const user = await User.create({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    ...options,
  });
  return { user, token: signToken(user._id) };
};
```

---

## Request Flow

### Detailed Flow for Protected Endpoint

```
1. Client Request
   │
   ├─→ POST /api/v1/posts
   │   Headers: { Authorization: "Bearer <token>" }
   │   Body: { title, content, type }
   │
   ↓
2. Express Routing
   │
   ├─→ Match route: router.post('/posts', ...)
   │
   ↓
3. CORS Middleware
   │
   ├─→ Check origin
   ├─→ Set CORS headers
   │
   ↓
4. Body Parser
   │
   ├─→ Parse JSON body
   ├─→ Attach to req.body
   │
   ↓
5. Auth Middleware (protect)
   │
   ├─→ Extract token from Authorization header
   ├─→ Verify JWT signature
   ├─→ Decode user ID from token
   ├─→ Query database for user
   ├─→ Check if user is active
   ├─→ Attach user to req.user
   │   OR throw CustomError if invalid
   │
   ↓
6. Validation Middleware
   │
   ├─→ Validate req.body with Joi schema
   ├─→ Check required fields
   ├─→ Validate data types
   ├─→ Check conditional requirements (e.g., event fields)
   │   OR throw CustomError if invalid
   │
   ↓
7. Async Handler Wrapper
   │
   ├─→ Wrap controller in Promise handler
   ├─→ Catch any errors and pass to next()
   │
   ↓
8. Controller (createPost)
   │
   ├─→ Extract data from req.body
   ├─→ Extract user from req.user
   ├─→ Create post in database
   ├─→ Format response
   ├─→ res.status(201).json({ message, results })
   │
   ↓
9. Response Sent
   │
   └─→ Client receives: { message, results }

ERROR PATH (if error occurs):
   │
   ├─→ Error thrown/caught
   │
   ↓
   Error Handler Middleware
   │
   ├─→ Check error type (CustomError vs generic)
   ├─→ Check for JWT errors
   ├─→ Format error response
   ├─→ res.status(statusCode).json({ errorCode, message, timestamp })
   │
   └─→ Client receives error response
```

---

## Directory Structure

```
src/
├── app.ts                      # Express app configuration
├── index.ts                    # Server entry point
├── jest.config.ts              # Jest configuration
│
├── config/                     # Environment configuration
│   ├── environments.ts         # Central config object
│   └── environments/           # Per-environment .env files
│       ├── development.env
│       ├── test.env
│       └── production.env
│
├── constants/                  # Application constants
│   └── errorConstants.ts       # Error definitions (13 types)
│
├── controllers/                # Request handlers
│   ├── authController.ts       # Auth: login, register, activate, etc.
│   ├── userController.ts       # User: profile, CRUD
│   ├── postController.ts       # Post: CRUD, like, comment, repost
│   ├── experienceController.ts # Experience: CRUD
│   └── uploadController.ts     # File upload handler
│
├── models/                     # Mongoose schemas
│   ├── user.model.ts           # User schema + IUser interface
│   ├── post.model.ts           # Post schema (4 types)
│   ├── comment.model.ts        # Comment schema
│   ├── experience.model.ts     # Work experience schema
│   ├── template.model.ts       # Email template mapping
│   └── index.ts                # Model exports
│
├── routes/                     # Express routes
│   ├── authRoutes.ts           # Auth endpoints
│   ├── userRoutes.ts           # User endpoints
│   ├── postRoutes.ts           # Post endpoints
│   ├── experienceRoutes.ts     # Experience endpoints
│   └── uploadRoutes.ts         # Upload endpoints
│
├── middlewares/                # Express middleware
│   ├── authMiddleware.ts       # JWT verification (protect)
│   ├── errorHandler.ts         # Global error handler
│   ├── asyncHandler.ts         # Async error wrapper
│   └── uploadMiddleware.ts     # Multer configuration
│
├── validators/                 # Request validation (Joi)
│   ├── authValidators.ts       # Auth request validation
│   ├── userValidators.ts       # User request validation
│   ├── postValidators.ts       # Post request validation
│   └── experienceValidators.ts # Experience request validation
│
├── lib/                        # External service clients
│   ├── mongodb.ts              # MongoDB connection
│   ├── jwt.ts                  # JWT signing/verifying
│   ├── sendgridClient.ts       # SendGrid email client
│   └── spacesClient.ts         # DigitalOcean Spaces (S3)
│
├── utils/                      # Utility functions
│   ├── CustomError.ts          # Custom error class
│   ├── AppError.ts             # Alternative error class
│   ├── sendEmail.ts            # Email sending utility
│   └── uploadFile.ts           # File upload to S3
│
├── types/                      # TypeScript type definitions
│   └── express/
│       └── index.d.ts          # Extend Express types (req.user)
│
├── docs/                       # API documentation (Swagger)
│   ├── swagger.ts              # Swagger configuration
│   ├── authPaths.ts            # Auth endpoint docs
│   ├── userPaths.ts            # User endpoint docs
│   ├── postPaths.ts            # Post endpoint docs
│   ├── experiencePaths.ts      # Experience endpoint docs
│   ├── uploadPaths.ts          # Upload endpoint docs
│   └── components.ts           # Shared schemas
│
├── public/                     # Static HTML files
│   ├── email-verified.html     # Email verification success page
│   ├── email-verification-error.html
│   └── reset-password.html     # Password reset form
│
└── tests/                      # Test suites (Jest)
    ├── setup.ts                # Global test setup/teardown
    ├── auth/                   # 7 auth tests
    ├── users/                  # 7 user tests
    ├── posts/                  # 12 post tests
    ├── experiences/            # 4 experience tests
    ├── uploads/                # 1 upload test
    ├── middlewares/            # 2 middleware tests
    └── helpers/                # Test data generators
        ├── userHelper.ts
        ├── postHelper.ts
        ├── experienceHelper.ts
        └── adminHelper.ts
```

---

## Database Design

### Entity Relationship Diagram

```
┌─────────────────┐
│      User       │
├─────────────────┤
│ _id             │───┐
│ email (unique)  │   │
│ name            │   │
│ password (hash) │   │
│ avatarUrl       │   │
│ industry        │   │
│ industryRole    │   │
│ isActive        │   │
│ activationToken │   │
│ resetToken      │   │
│ termsAccepted   │   │
│ isAdmin         │   │
└─────────────────┘   │
        │             │
        │ 1:N         │
        │             │
        ↓             │
┌─────────────────┐   │
│   Experience    │   │
├─────────────────┤   │
│ _id             │   │
│ user (ref)      │───┘
│ title           │
│ companyName     │
│ locationName    │
│ startDate       │
│ endDate         │
│ currentWorkplace│
└─────────────────┘

┌─────────────────┐
│      Post       │
├─────────────────┤
│ _id             │───┐
│ author (ref)    │───┼───→ User._id
│ type (enum)     │   │
│ title           │   │
│ content         │   │
│ mediaUrls[]     │   │
│ videoUrl        │   │
│ logoUrl         │   │
│ urls[]          │   │
│ likes[] (ref)   │───┼───→ User._id[]
│ likeCount       │   │
│ commentCount    │   │
│ repost (ref)    │───┼───→ Post._id (self-reference)
│ repostsBy[]     │───┼───→ User._id[]
│ repostCount     │   │
│ attendees[]     │───┼───→ User._id[] (events only)
│ startDate       │   │     (event fields)
│ endDate         │   │
│ eventType       │   │
│ availableSeats  │   │
│ experience (ref)│───┼───→ Experience._id
└─────────────────┘   │
        │             │
        │ 1:N         │
        │             │
        ↓             │
┌─────────────────┐   │
│    Comment      │   │
├─────────────────┤   │
│ _id             │   │
│ post (ref)      │───┘
│ author (ref)    │───→ User._id
│ content         │
└─────────────────┘

┌─────────────────┐
│    Template     │
├─────────────────┤
│ _id             │
│ templateId      │  # SendGrid template ID
│ templateName    │  # Human-readable name
└─────────────────┘

```

### Indexes

#### User Model

- `email`: unique, sparse
- `activationToken`: optional
- `resetToken`: optional

#### Post Model

- `author`: indexed for fast author queries
- `type`: indexed for filtering by post type
- Compound index on `createdAt` (descending) for pagination

#### Comment Model

- `post`: indexed for fast comment lookups
- `author`: indexed for author queries

#### Experience Model

- `user`: indexed for user experience queries

---

## Error Handling

### Error Hierarchy

```
Error (JavaScript native)
  │
  ├─→ CustomError (src/utils/CustomError.ts)
  │     ├─ status: number (HTTP status code)
  │     ├─ errorCode: number (custom error code)
  │     ├─ message: string
  │     └─ timestamp: string (ISO 8601)
  │
  └─→ Generic Error
        └─ Handled as 500 Internal Server Error
```

### Error Flow

```
1. Error Occurs
   │
   ├─→ Controller throws CustomError
   │   OR
   ├─→ Async operation fails (caught by asyncHandler)
   │   OR
   └─→ Validation fails (Joi throws)
   │
   ↓
2. Error Caught
   │
   ├─→ asyncHandler wraps controller
   ├─→ Promise.resolve(fn()).catch(next)
   ├─→ Pass error to next middleware
   │
   ↓
3. Error Handler Middleware
   │
   ├─→ Check if CustomError → format and return
   ├─→ Check if JWT error → convert to CustomError format
   ├─→ Otherwise → return 500 with stack trace (dev only)
   │
   ↓
4. Response
   │
   └─→ Client receives: { errorCode, message, timestamp }
```

### Error Constants

Centralized in `src/constants/errorConstants.ts`:

```typescript
export const ERROR_CONSTANTS = {
  AUTHORIZATION_TOKEN: {
    name: 'AUTHORIZATION_TOKEN',
    defaultMessage: 'No authorization token was found',
    status: 401,
    errorCode: 1,
  },
  // ... 12 more error types
} as const;
```

### Usage Pattern

```typescript
// In controller
if (!user) {
  throw new CustomError('USER_NOT_FOUND', 'User not found');
}

// CustomError constructor
constructor(errorName: ErrorKey, customMessage = '') {
  const error = ERROR_CONSTANTS[errorName];
  super(customMessage || error.defaultMessage);
  this.status = error.status;
  this.errorCode = error.errorCode;
  this.timestamp = new Date().toISOString();
}
```

---

## Authentication & Authorization

### JWT Authentication Flow

```
1. User Registration/Login
   │
   ├─→ Validate credentials
   ├─→ Generate JWT token
   │     signToken(userId)
   │     Algorithm: HS256
   │     Payload: { _id: userId }
   │     Expiration: 2 hours
   │     Secret: JWT_SECRET (env)
   │
   └─→ Return token to client

2. Client Stores Token
   │
   └─→ LocalStorage/SessionStorage

3. Client Makes Request
   │
   ├─→ Include in Authorization header
   │     Authorization: Bearer <token>
   │
   └─→ Send request

4. Server Validates (protect middleware)
   │
   ├─→ Extract token from header
   ├─→ Verify signature with JWT_SECRET
   ├─→ Decode payload { _id: userId }
   ├─→ Query database for user
   ├─→ Check isActive: true
   ├─→ Attach user to req.user
   │
   └─→ Pass to next middleware

5. Controller Executes
   │
   ├─→ Access req.user._id
   ├─→ Perform authorized actions
   │
   └─→ Return response
```

### Authorization Patterns

#### Resource Ownership

```typescript
// Check if user owns resource
const post = await Post.findById(postId);
if (post.author.toString() !== req.user._id.toString()) {
  throw new CustomError('FORBIDDEN', 'You do not have permission');
}
```

#### Action Restrictions

```typescript
// Prevent self-actions
if (post.author.toString() === req.user._id.toString()) {
  throw new CustomError('BAD_REQUEST', 'Cannot repost your own post');
}

// Prevent duplicate actions
const alreadyReposted = post.repostsBy.includes(req.user._id);
if (alreadyReposted) {
  throw new CustomError('CONFLICT', 'You have already reposted this post');
}
```

#### Role-Based (Not Fully Implemented)

```typescript
// Admin flag exists but not enforced
if (req.user.isAdmin) {
  // Admin-only action
}
```

---

## File Upload System

### Upload Flow

```
1. Client Uploads File
   │
   ├─→ POST /api/v1/uploads
   │   Content-Type: multipart/form-data
   │   Headers: Authorization: Bearer <token>
   │   Body: file (binary)
   │
   ↓
2. Multer Middleware
   │
   ├─→ Parse multipart form data
   ├─→ Store file in memory (memoryStorage)
   ├─→ Validate file size (max 10MB)
   ├─→ Attach to req.file
   │
   ↓
3. Upload Controller
   │
   ├─→ Extract file from req.file
   ├─→ Generate UUID
   ├─→ Create unique filename: {uuid}-{originalname}
   │
   ↓
4. Upload to DigitalOcean Spaces
   │
   ├─→ Use AWS SDK v3 (S3-compatible)
   ├─→ Upload with Upload class from @aws-sdk/lib-storage
   ├─→ Set ACL to public-read
   ├─→ Store in configured bucket
   │
   ↓
5. Return URL
   │
   └─→ Client receives: {
         url: "https://{bucket}.{endpoint}/{key}"
       }
```

### Storage Configuration

```typescript
// src/lib/spacesClient.ts
export const s3Client = new S3Client({
  endpoint: `https://${ENV.DO_SPACES_ENDPOINT}`,
  region: ENV.DO_SPACES_REGION,
  credentials: {
    accessKeyId: ENV.DO_SPACES_KEY,
    secretAccessKey: ENV.DO_SPACES_SECRET,
  },
});

// Upload function
export const uploadFile = async (file: Express.Multer.File) => {
  const key = `${uuid()}-${file.originalname}`;
  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: ENV.DO_SPACES_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ACL: 'public-read',
    },
  });
  await upload.done();
  return `https://${ENV.DO_SPACES_BUCKET_NAME}.${ENV.DO_SPACES_ENDPOINT}/${key}`;
};
```

---

## Email System

### Email Flow

```
1. Trigger Event
   │
   ├─→ User registers (activation email)
   ├─→ User requests password reset
   └─→ Other email triggers
   │
   ↓
2. Send Email Function
   │
   ├─→ Get template from database (Template model)
   │     Template.findOne({ templateName })
   │
   ├─→ Map template name to SendGrid template ID
   │
   ↓
3. SendGrid API
   │
   ├─→ Use @sendgrid/mail library
   ├─→ Set dynamic template data
   ├─→ Send email via SendGrid
   │     sgMail.send({
   │       to: email,
   │       from: EMAIL_FROM,
   │       templateId: template.templateId,
   │       dynamicTemplateData: { ... }
   │     })
   │
   ↓
4. User Receives Email
   │
   └─→ Email contains link with token
       (e.g., /activate/:activationToken)
```

### Template Management

Email templates are stored in SendGrid and mapped in the database:

```typescript
// Template Model
{
  templateId: "d-1234567890abcdef",  // SendGrid template ID
  templateName: "welcome-email",      // Human-readable name
}

// Usage
const template = await Template.findOne({ templateName: 'welcome-email' });
await sendEmail(user.email, template.templateId, { name: user.name });
```

---

## Code Conventions

### File Naming

- **Controllers:** `{entity}Controller.ts` (e.g., `authController.ts`)
- **Models:** `{entity}.model.ts` (e.g., `user.model.ts`)
- **Routes:** `{entity}Routes.ts` (e.g., `userRoutes.ts`)
- **Validators:** `{entity}Validators.ts` (e.g., `authValidators.ts`)
- **Middleware:** `{feature}Middleware.ts` (e.g., `authMiddleware.ts`)
- **Tests:** `{number}_{action}.test.ts` (e.g., `01_login.test.ts`)

### Code Style

- **Casing:**
  - Files: camelCase
  - Interfaces: PascalCase with `I` prefix (e.g., `IUser`)
  - Classes: PascalCase
  - Functions: camelCase
  - Constants: UPPER_SNAKE_CASE

- **Async/Await:** Always use async/await over raw promises

- **Error Handling:** Always throw `CustomError` with predefined error constants

- **Response Format:** Always return standardized JSON:
  ```typescript
  {
    message: string,
    results: any,
    count?: number,    // For pagination
    token?: string     // For auth
  }
  ```

### TypeScript

- **Strict Mode:** Enabled in `tsconfig.json`
- **Interfaces:** Define for all models and major data structures
- **Type Safety:** Leverage TypeScript for compile-time checks
- **No Implicit Any:** Set to false for flexibility

---

## Performance Considerations

### Database Optimization

1. **Indexes:** Key fields indexed for fast queries
2. **Pagination:** All list endpoints support skip/limit
3. **Population:** Strategic use of `.populate()` for related data
4. **Connection Pooling:** Mongoose handles connection pooling

### Caching

Currently not implemented. Consider adding:

- Redis for session storage
- In-memory cache for frequently accessed data
- CDN for static assets

### API Optimization

1. **Async Operations:** All I/O operations are async
2. **Error Handling:** Centralized to reduce code duplication
3. **Middleware Chain:** Efficient request processing
4. **Validation:** Early validation prevents unnecessary database queries

---

## Scalability

### Horizontal Scaling

The API is stateless (JWT-based auth), making it horizontally scalable:

1. **Load Balancer:** Distribute requests across multiple instances
2. **Shared Database:** All instances connect to same MongoDB
3. **Shared Storage:** DigitalOcean Spaces accessible from all instances
4. **No Session State:** JWT tokens eliminate need for session storage

### Vertical Scaling

Single instance can be scaled by:

- Increasing server resources (CPU, RAM)
- Optimizing database queries
- Adding database indexes
- Implementing caching

---

## Security

### Current Security Measures

1. **Password Hashing:** bcrypt with 10 salt rounds
2. **JWT Authentication:** Signed tokens with secret key
3. **Input Validation:** Joi schema validation on all inputs
4. **Error Handling:** No sensitive data in error messages
5. **CORS:** Configured to allow specific origins

### Recommended Improvements

1. **Rate Limiting:** Prevent brute force attacks
2. **Helmet.js:** Security headers
3. **SQL Injection:** Already protected (NoSQL)
4. **XSS Protection:** Sanitize user input
5. **HTTPS:** Enforce in production
6. **Environment Variables:** Never commit secrets

---

## Future Enhancements

1. **WebSocket Support:** Real-time notifications
2. **Search:** Full-text search with Elasticsearch
3. **Caching Layer:** Redis for performance
4. **Message Queue:** Background job processing
5. **Microservices:** Break into smaller services if needed
6. **GraphQL:** Alternative to REST API
7. **Monitoring:** APM tools (New Relic, Datadog)
8. **Logging:** Structured logging (Winston, Pino)
