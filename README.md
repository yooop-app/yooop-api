# Yooop API

A professional social networking platform API built with Node.js, TypeScript, and MongoDB. Similar to LinkedIn, Yooop enables users to build professional profiles, share content, connect with others, post job opportunities, announce funding, organize events, and track their career experiences.

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.17.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Documentation](#documentation)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### User Management

- 👤 **User Registration & Authentication** - Email-based registration with JWT authentication
- ✉️ **Email Verification** - Account activation via email
- 🔐 **Password Reset** - Secure password reset with email tokens
- 📝 **Profile Management** - Comprehensive user profiles with industry roles and locations
- 🏢 **Work Experience Tracking** - Add and manage professional experience history

### Social Features

- 📱 **Multiple Post Types** - Regular posts, events, job postings, and funding announcements
- ❤️ **Social Interactions** - Like, comment, and repost functionality
- 📅 **Event Management** - Create events with RSVP and seat limits
- 💼 **Job Postings** - Share job opportunities with application tracking
- 🔍 **User Discovery** - Search and filter users by industry and role

### Media & Communication

- 📤 **File Uploads** - Cloud-based file storage via DigitalOcean Spaces
- 📧 **Email Notifications** - Template-based emails via SendGrid
- 🖼️ **Media Support** - Images, videos, and logos in posts

### Technical Features

- 🔒 **Secure Authentication** - JWT with bcrypt password hashing
- ✅ **Input Validation** - Comprehensive request validation with Joi
- 🚨 **Error Handling** - Centralized error management with custom error codes
- 📚 **API Documentation** - Interactive Swagger/OpenAPI documentation
- 🧪 **Comprehensive Testing** - 175+ tests with Jest and Supertest
- 🎨 **Code Quality** - ESLint, Prettier, Husky, and lint-staged

---

## Tech Stack

### Core

- **Runtime:** Node.js >= 22.17.0
- **Language:** TypeScript 5.8.3 (strict mode)
- **Framework:** Express.js 5.1.0
- **Database:** MongoDB via Mongoose 8.16.2

### Authentication & Security

- **JWT:** jsonwebtoken 9.0.2
- **Password Hashing:** bcrypt 6.0.0
- **Validation:** Joi 17.13.3

### External Services

- **Email:** SendGrid (@sendgrid/mail 8.1.5)
- **Cloud Storage:** AWS SDK v3 for DigitalOcean Spaces
- **File Upload:** Multer 2.0.2

### Development & Testing

- **Testing:** Jest 29.4.0 with ts-jest, Supertest 7.1.1
- **Dev Server:** ts-node-dev 2.0.0 with hot reload
- **Code Quality:** ESLint 8.57.1, Prettier 3.6.1
- **Git Hooks:** Husky 9.1.7, lint-staged 16.1.2

---

## Quick Start

### Prerequisites

- **Node.js** >= 22.17.0
- **MongoDB** >= 6.0 (running locally or cloud instance)
- **npm** >= 9.0.0

### Installation

```bash
# Clone repository
git clone <repository-url>
cd yooop-api

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your configuration

# Start MongoDB (if running locally)
# macOS
brew services start mongodb-community

# Start development server
npm run dev
```

Server starts at `http://localhost:3000`

### Environment Variables

Create a `.env` file in the root directory:

```bash
# Database
MONGO_URI=mongodb://localhost:27017/yooop_dev

# Server
PORT=3000
NODE_ENV=development

# Authentication
JWT_SECRET=your_jwt_secret_change_in_production

# Email (SendGrid)
SENDGRID_API_KEY=SG.your_sendgrid_api_key
EMAIL_FROM=noreply@yourdomain.com

# URLs
WEB_URL=http://localhost:3000
API_URL=http://localhost:3000

# DigitalOcean Spaces
DO_SPACES_KEY=your_spaces_key
DO_SPACES_SECRET=your_spaces_secret
DO_SPACES_REGION=nyc3
DO_SPACES_ENDPOINT=nyc3.digitaloceanspaces.com
DO_SPACES_BUCKET_NAME=your-bucket-name

# Terms Version
CURRENT_TERMS_VERSION=1.0
```

### Verify Installation

Visit `http://localhost:3000/api-docs` to see the interactive API documentation.

---

## Documentation

Comprehensive documentation is available in the `docs/` directory:

### 📖 Core Documentation

- **[API Reference](docs/API.md)** - Complete API endpoint documentation with request/response examples
- **[Architecture Guide](docs/ARCHITECTURE.md)** - System design, patterns, and code organization
- **[Development Guide](docs/DEVELOPMENT.md)** - How to develop features and contribute
- **[Testing Guide](docs/TESTING.md)** - Testing philosophy, patterns, and best practices
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Production deployment instructions

### 🔗 Quick Links

- **API Documentation (Interactive):** http://localhost:3000/api-docs
- **Base API URL:** http://localhost:3000/api/v1
- **Health Check:** http://localhost:3000/health

---

## Project Structure

```
yooop-api/
├── src/                        # Source code
│   ├── app.ts                  # Express app setup
│   ├── index.ts                # Server entry point
│   ├── config/                 # Environment configuration
│   ├── constants/              # Error constants
│   ├── controllers/            # Request handlers
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # Express routes
│   ├── middlewares/            # Express middleware
│   ├── validators/             # Request validation (Joi)
│   ├── lib/                    # External service clients
│   ├── utils/                  # Utility functions
│   ├── types/                  # TypeScript types
│   ├── docs/                   # Swagger documentation
│   ├── public/                 # Static HTML files
│   └── tests/                  # Test suites
├── docs/                       # Documentation files
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT.md
│   ├── TESTING.md
│   └── DEPLOYMENT.md
├── dist/                       # Compiled JavaScript (generated)
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── jest.config.ts              # Jest configuration
├── .eslintrc.json              # ESLint configuration
├── .prettierrc                 # Prettier configuration
├── .env                        # Environment variables (not committed)
└── README.md                   # This file
```

---

## API Endpoints

### Authentication

- `POST /api/v1/register` - Register new user
- `POST /api/v1/login` - Login user
- `GET /api/v1/activate/:token` - Activate account
- `POST /api/v1/forgot-password` - Request password reset
- `PATCH /api/v1/reset-password/:token` - Reset password
- `PATCH /api/v1/change-password` - Change password (protected)
- `POST /api/v1/refresh-token` - Refresh JWT token
- `POST /api/v1/accept-terms` - Accept terms (protected)

### Users

- `GET /api/v1/profile` - Get my profile (protected)
- `PATCH /api/v1/profile` - Update profile (protected)
- `DELETE /api/v1/profile` - Delete profile (protected)
- `GET /api/v1/users` - Get all users with filters (protected)
- `GET /api/v1/users/:userId` - Get user details (protected)
- `GET /api/v1/users/:userId/posts` - Get user posts (protected)
- `GET /api/v1/users/:userId/experiences` - Get user experiences (protected)

### Posts

- `GET /api/v1/posts` - Get all posts (protected)
- `POST /api/v1/posts` - Create post (protected)
- `GET /api/v1/posts/:postId` - Get post details (protected)
- `PATCH /api/v1/posts/:postId` - Update post (protected)
- `DELETE /api/v1/posts/:postId` - Delete post (protected)
- `POST /api/v1/posts/:postId/likes` - Like/unlike post (protected)
- `POST /api/v1/posts/:postId/comments` - Comment on post (protected)
- `POST /api/v1/posts/:postId/repost` - Repost (protected)
- `POST /api/v1/posts/:postId/attend` - Attend event (protected)
- `GET /api/v1/post/:postId/likes` - Get likes list (protected)
- `GET /api/v1/post/:postId/repost` - Get reposts list (protected)
- `GET /api/v1/post/:postId/comments` - Get comments list (protected)
- `DELETE /api/v1/posts/:postId/comments/:commentId` - Delete comment (protected)

### Experiences

- `POST /api/v1/experiences` - Create experience (protected)
- `GET /api/v1/experiences` - Get my experiences (protected)
- `PATCH /api/v1/experiences/:id` - Update experience (protected)
- `DELETE /api/v1/experiences/:id` - Delete experience (protected)

### Uploads

- `POST /api/v1/uploads` - Upload file (protected)

See [API Documentation](docs/API.md) for detailed request/response examples.

---

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- src/tests/auth/01_login.test.ts

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

### Test Coverage

- **Total Tests:** 175+ tests across 35 test suites
- **Coverage:** ~78% overall
- **Categories:**
  - Authentication (7 tests)
  - Users (7 tests)
  - Posts (17 tests)
  - Experiences (4 tests)
  - Uploads (1 test)
  - Middlewares (2 tests)

See [Testing Guide](docs/TESTING.md) for detailed testing documentation.

---

## Scripts

```bash
# Development
npm run dev              # Start development server with hot reload

# Building
npm run build            # Build for production (compiles TS + copies public files)
npm start                # Start production server

# Testing
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
```

---

## Architecture

Yooop API follows a **layered MVC architecture** with clear separation of concerns:

```
Request → Routes → Middleware (Auth, Validation) → Controller → Models → Database
                          ↓
                    Utils (Error Handling)
                          ↓
                    Response
```

### Key Patterns

- **MVC Pattern:** Separation of models, views (JSON), and controllers
- **Middleware Chain:** Authentication, validation, error handling
- **Repository Pattern:** Mongoose models as data repositories
- **Error-First:** Centralized error handling with custom error codes
- **JWT Authentication:** Stateless authentication for scalability

See [Architecture Guide](docs/ARCHITECTURE.md) for detailed architecture documentation.

---

## Error Handling

All errors return a standardized JSON format:

```json
{
  "errorCode": 1,
  "message": "No authorization token was found",
  "timestamp": "2025-01-15T10:00:00.000Z"
}
```

### Error Codes

| Code | Status | Description                         |
| ---- | ------ | ----------------------------------- |
| 1    | 401    | Missing/invalid authorization token |
| 2    | 400    | Missing required parameters         |
| 3    | 406    | Request validation failed           |
| 4    | 404    | Resource not found                  |
| 5    | 403    | Insufficient privileges             |
| 6    | 401    | Invalid credentials                 |
| 7    | 400    | Email already in use                |
| 8    | 400    | Bad request                         |
| 9    | 500    | File upload failed                  |
| 10   | 409    | Conflict (duplicate action)         |
| 11   | 401    | User not found                      |
| 100  | 401    | Invalid JWT token                   |
| 101  | 401    | JWT token expired                   |
| 102  | 401    | JWT token malformed                 |

---

## Database Models

### User

- Email-based authentication
- Profile information (name, bio, avatar, location)
- Industry and role classification
- Work experience history
- Terms acceptance tracking

### Post

- Four types: post, event, job, funding
- Social interactions (likes, comments, reposts)
- Event-specific fields (dates, location, seats, attendees)
- Job/funding-specific fields (URLs)
- Media support (images, videos, logos)

### Comment

- User comments on posts
- Author and timestamp tracking

### Experience

- Work history for users
- Current workplace flag
- Date range tracking

### Template

- Email template mapping for SendGrid

See [Architecture Guide](docs/ARCHITECTURE.md) for detailed database schema.

---

## Security

### Implemented Security Measures

- 🔐 **Password Hashing:** bcrypt with 10 salt rounds
- 🎫 **JWT Authentication:** Signed tokens with 2-hour expiration
- ✅ **Input Validation:** Joi schema validation on all inputs
- 🚫 **Error Handling:** No sensitive data in error messages
- 🌐 **CORS:** Configured for specific origins

### Recommended for Production

- Rate limiting (prevent brute force)
- Helmet.js (security headers)
- HTTPS enforcement
- Environment variable validation
- API key rotation

See [Deployment Guide](docs/DEPLOYMENT.md) for security best practices.

---

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch:** `git checkout -b feature/your-feature`
3. **Make your changes**
4. **Write tests** for new features
5. **Ensure tests pass:** `npm test`
6. **Ensure code quality:** `npm run lint` and `npm run format`
7. **Commit changes:** `git commit -m "feat: add your feature"`
8. **Push to branch:** `git push origin feature/your-feature`
9. **Create Pull Request** to `development` branch

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `test:` Adding or updating tests
- `refactor:` Code refactoring
- `chore:` Maintenance tasks

See [Development Guide](docs/DEVELOPMENT.md) for detailed contribution guidelines.

---

## Git Workflow

- **`main`** - Production-ready code
- **`development`** - Active development (create PRs here)
- **`feature/*`** - New features
- **`bugfix/*`** - Bug fixes
- **`hotfix/*`** - Urgent production fixes

---

## Deployment

Ready to deploy? See our [Deployment Guide](docs/DEPLOYMENT.md) for:

- Pre-deployment checklist
- Build process
- Environment configuration
- Deployment options (Heroku, AWS, Google Cloud, DigitalOcean, Docker)
- Cloud services setup (SendGrid, DigitalOcean Spaces)
- CI/CD pipeline setup
- Monitoring and logging
- Security considerations

---

## Performance

### Current Optimizations

- Database indexes on frequently queried fields
- Pagination on all list endpoints
- Mongoose population for related data
- Async/await for all I/O operations
- Connection pooling for MongoDB

### Scalability

The API is **stateless** (JWT-based auth), making it horizontally scalable:

- Deploy multiple instances behind a load balancer
- All instances share same MongoDB database
- All instances access same DigitalOcean Spaces storage

---

## Roadmap

### Upcoming Features

- [ ] Real-time notifications (WebSocket)
- [ ] Full-text search (Elasticsearch)
- [ ] Caching layer (Redis)
- [ ] Message queue (Bull/RabbitMQ)
- [ ] GraphQL API
- [ ] Admin dashboard
- [ ] Analytics and insights
- [ ] Direct messaging
- [ ] Follow/connection system
- [ ] Feed algorithm

---

## Troubleshooting

### Common Issues

**MongoDB connection failed:**

```bash
# Check if MongoDB is running
brew services list | grep mongodb

# Start MongoDB
brew services start mongodb-community
```

**Port already in use:**

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

**Tests failing:**

```bash
# Clean test database
mongosh yooop_test --eval "db.dropDatabase()"

# Run tests again
npm test
```

See [Development Guide](docs/DEVELOPMENT.md) for more troubleshooting tips.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Support

- **Documentation:** [docs/](docs/)
- **Issues:** [GitHub Issues](https://github.com/yourusername/yooop-api/issues)
- **API Docs:** http://localhost:3000/api-docs

---

## Acknowledgments

Built with:

- [Express.js](https://expressjs.com/) - Web framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [MongoDB](https://www.mongodb.com/) - Database
- [Mongoose](https://mongoosejs.com/) - ODM
- [Jest](https://jestjs.io/) - Testing framework
- [SendGrid](https://sendgrid.com/) - Email delivery
- [DigitalOcean Spaces](https://www.digitalocean.com/products/spaces) - File storage

---

## Status

**Current Version:** 1.0.0

**Status:** ✅ Production-ready

**Last Updated:** January 2025

---

Made with ❤️ by the 30Hills Team
