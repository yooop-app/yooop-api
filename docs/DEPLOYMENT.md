# Deployment Guide

Complete guide for deploying Yooop API to production.

---

## Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Build Process](#build-process)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Deployment Options](#deployment-options)
- [Cloud Services Setup](#cloud-services-setup)
- [Monitoring & Logging](#monitoring--logging)
- [Security Considerations](#security-considerations)
- [CI/CD Pipeline](#cicd-pipeline)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

### Code Quality

- [ ] All tests pass: `npm test`
- [ ] No linting errors: `npm run lint`
- [ ] Code formatted: `npm run format`
- [ ] TypeScript compiles: `npx tsc --noEmit`
- [ ] No security vulnerabilities: `npm audit`

### Configuration

- [ ] Environment variables documented
- [ ] Secrets stored securely (not in code)
- [ ] Database connection string configured
- [ ] CORS origins set correctly
- [ ] JWT secret is strong (64+ characters)
- [ ] SendGrid API key configured
- [ ] DigitalOcean Spaces credentials configured

### Features

- [ ] All endpoints tested
- [ ] Error handling verified
- [ ] Authentication working
- [ ] File upload working
- [ ] Email sending working

### Documentation

- [ ] API documentation up-to-date
- [ ] README updated
- [ ] Environment variables documented
- [ ] Deployment steps documented

---

## Build Process

### 1. Clean Build

```bash
# Remove old build
rm -rf dist/

# Clean install dependencies
rm -rf node_modules/
npm install --production=false
```

### 2. Run Tests

```bash
npm test
```

Ensure all tests pass before deploying.

### 3. Build TypeScript

```bash
npm run build
```

This:

1. Compiles TypeScript to JavaScript (`tsc`)
2. Copies `src/public/` to `dist/public/` (for HTML files)
3. Outputs to `dist/` directory

### 4. Verify Build

```bash
# Check dist directory
ls -la dist/

# Should contain:
# - index.js (entry point)
# - app.js
# - controllers/
# - models/
# - routes/
# - middlewares/
# - public/ (important for email verification pages)
```

### 5. Test Production Build Locally

```bash
# Set production environment
export NODE_ENV=production

# Start production server
npm start

# Test endpoints
curl http://localhost:3000/api/v1/
```

---

## Environment Configuration

### Production Environment Variables

Create `.env.production` or set via cloud platform:

```bash
# Environment
NODE_ENV=production

# Server
PORT=3000

# Database - MongoDB Atlas or managed MongoDB
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/yooop_prod?retryWrites=true&w=majority

# Authentication
JWT_SECRET=SUPER_SECURE_SECRET_KEY_MINIMUM_64_CHARACTERS_LONG_CHANGE_THIS

# Email - SendGrid
SENDGRID_API_KEY=SG.your_production_sendgrid_api_key
EMAIL_FROM=noreply@yourdomain.com

# URLs - Use production domain
WEB_URL=https://yourdomain.com
API_URL=https://api.yourdomain.com

# DigitalOcean Spaces (or AWS S3)
DO_SPACES_KEY=your_production_spaces_key
DO_SPACES_SECRET=your_production_spaces_secret
DO_SPACES_REGION=nyc3
DO_SPACES_ENDPOINT=nyc3.digitaloceanspaces.com
DO_SPACES_BUCKET_NAME=yooop-prod

# Terms Version
CURRENT_TERMS_VERSION=1.0
```

### Environment Variable Security

**Never commit:**

- `.env.production`
- Any file with actual secrets

**Use:**

- Cloud platform secrets management (AWS Secrets Manager, Google Secret Manager)
- Environment variables in hosting platform
- CI/CD secrets

---

## Database Setup

### Option 1: MongoDB Atlas (Recommended)

1. **Create Atlas Account**
   - Visit https://www.mongodb.com/cloud/atlas
   - Sign up or log in

2. **Create Cluster**
   - Choose cloud provider (AWS, Google Cloud, Azure)
   - Select region (closest to your API server)
   - Choose tier (M10+ for production)

3. **Configure Security**

   ```
   Security → Network Access:
   - Add IP addresses (or 0.0.0.0/0 temporarily)

   Security → Database Access:
   - Create database user
   - Generate strong password
   - Grant read/write access to specific database
   ```

4. **Get Connection String**

   ```
   mongodb+srv://username:password@cluster.mongodb.net/yooop_prod
   ```

5. **Test Connection**
   ```bash
   mongosh "mongodb+srv://username:password@cluster.mongodb.net/yooop_prod"
   ```

### Option 2: Self-Hosted MongoDB

If hosting MongoDB yourself:

```bash
# Install MongoDB
# Configure replica set for production
# Set up authentication
# Configure backups
# Monitor performance
```

### Database Indexes

Ensure indexes are created:

```typescript
// Automatically created by Mongoose on first connection
// But verify in production

// User indexes
db.users.createIndex({ email: 1 }, { unique: true, sparse: true });

// Post indexes
db.posts.createIndex({ author: 1, createdAt: -1 });
db.posts.createIndex({ type: 1 });

// Comment indexes
db.comments.createIndex({ post: 1 });
db.comments.createIndex({ author: 1 });

// Experience indexes
db.experiences.createIndex({ user: 1 });
```

---

## Deployment Options

### Option 1: Heroku

#### Setup

```bash
# Install Heroku CLI
brew install heroku/brew/heroku

# Login
heroku login

# Create app
heroku create yooop-api

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set JWT_SECRET=your_secret
heroku config:set SENDGRID_API_KEY=your_key
# ... set all other env vars

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### Procfile

```
web: node dist/index.js
```

---

### Option 2: AWS Elastic Beanstalk

#### Setup

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p node.js-18 yooop-api

# Create environment
eb create yooop-api-prod

# Set environment variables
eb setenv NODE_ENV=production JWT_SECRET=your_secret

# Deploy
eb deploy

# Open app
eb open
```

---

### Option 3: Google Cloud Platform (Cloud Run)

#### Setup

```bash
# Install gcloud CLI
# ... (see Google Cloud docs)

# Authenticate
gcloud auth login

# Create project
gcloud projects create yooop-api

# Enable APIs
gcloud services enable run.googleapis.com

# Deploy
gcloud run deploy yooop-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated

# Set environment variables
gcloud run services update yooop-api \
  --set-env-vars JWT_SECRET=your_secret,NODE_ENV=production
```

---

### Option 4: DigitalOcean App Platform

#### Setup

1. **Connect GitHub Repository**
   - Go to DigitalOcean App Platform
   - Connect your GitHub account
   - Select repository

2. **Configure Build**

   ```yaml
   name: yooop-api
   services:
     - name: api
       build_command: npm run build
       run_command: npm start
       environment_slug: node-js
       envs:
         - key: NODE_ENV
           value: production
         - key: JWT_SECRET
           value: ${JWT_SECRET}
           type: SECRET
   ```

3. **Set Environment Variables**
   - In App Platform console
   - Add all required env vars as secrets

4. **Deploy**
   - Automatic deployment on git push

---

### Option 5: Docker + VPS (DigitalOcean Droplet, AWS EC2, etc.)

#### Dockerfile

```dockerfile
FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --production

# Copy built application
COPY dist/ ./dist/

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/index.js"]
```

#### docker-compose.yml (with MongoDB)

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - '3000:3000'
    environment:
      - NODE_ENV=production
      - MONGO_URI=mongodb://mongo:27017/yooop_prod
      - JWT_SECRET=${JWT_SECRET}
      - SENDGRID_API_KEY=${SENDGRID_API_KEY}
      # ... other env vars
    depends_on:
      - mongo

  mongo:
    image: mongo:6
    ports:
      - '27017:27017'
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

#### Build and Deploy

```bash
# Build image
docker build -t yooop-api .

# Run container
docker run -d -p 3000:3000 \
  -e NODE_ENV=production \
  -e MONGO_URI=your_mongo_uri \
  -e JWT_SECRET=your_secret \
  yooop-api

# Or use docker-compose
docker-compose up -d

# View logs
docker logs -f yooop-api
```

---

## Cloud Services Setup

### SendGrid Email Service

1. **Create Account**
   - Visit https://sendgrid.com
   - Sign up and verify email

2. **Create API Key**

   ```
   Settings → API Keys → Create API Key
   - Name: Yooop API Production
   - Permissions: Full Access (or Mail Send only)
   - Copy key (only shown once!)
   ```

3. **Verify Sender**

   ```
   Settings → Sender Authentication
   - Verify single sender email
   - Or verify domain (recommended for production)
   ```

4. **Create Email Templates**

   ```
   Email API → Dynamic Templates
   - Create templates for:
     - Welcome/Activation email
     - Password reset email
   - Note template IDs
   ```

5. **Add Templates to Database**
   ```typescript
   // Run once in production
   await Template.create([
     {
       templateName: 'welcome',
       templateId: 'd-1234567890abcdef',
     },
     {
       templateName: 'resetPassword',
       templateId: 'd-abcdef1234567890',
     },
   ]);
   ```

---

### DigitalOcean Spaces (File Storage)

1. **Create Space**

   ```
   Manage → Spaces → Create Space
   - Region: Choose closest to API
   - Name: yooop-prod
   - CDN: Enable
   - File Listing: Restrict
   ```

2. **Create API Key**

   ```
   API → Spaces Keys → Generate New Key
   - Note: Access Key and Secret Key
   ```

3. **Configure CORS**

   ```json
   [
     {
       "AllowedOrigins": ["https://yourdomain.com"],
       "AllowedMethods": ["GET", "POST", "PUT"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

4. **Set Environment Variables**
   ```bash
   DO_SPACES_KEY=your_access_key
   DO_SPACES_SECRET=your_secret_key
   DO_SPACES_REGION=nyc3
   DO_SPACES_ENDPOINT=nyc3.digitaloceanspaces.com
   DO_SPACES_BUCKET_NAME=yooop-prod
   ```

---

## Monitoring & Logging

### Application Logging

#### Winston Logger Setup

```bash
npm install winston
```

```typescript
// src/lib/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  );
}
```

#### Use in Application

```typescript
import { logger } from './lib/logger';

// Replace console.log
logger.info('Server started', { port: ENV.PORT });
logger.error('Database error', { error: err.message });
```

---

### Monitoring Tools

#### Option 1: New Relic

```bash
npm install newrelic

# Create newrelic.js config
# Add to start command
node -r newrelic dist/index.js
```

#### Option 2: Datadog

```bash
npm install dd-trace

# Add to index.ts (first line)
import 'dd-trace/init';
```

#### Option 3: Sentry (Error Tracking)

```bash
npm install @sentry/node

# In index.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: 'your_sentry_dsn',
  environment: process.env.NODE_ENV,
});
```

---

### Health Checks

Add health endpoint:

```typescript
// src/routes/healthRoutes.ts
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.get('/health/db', async (req, res) => {
  try {
    await mongoose.connection.db.admin().ping();
    res.status(200).json({ status: 'database healthy' });
  } catch (error) {
    res.status(500).json({ status: 'database unhealthy', error: error.message });
  }
});
```

---

## Security Considerations

### 1. HTTPS Only

```typescript
// Force HTTPS in production
if (ENV.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.header('host')}${req.url}`);
    }
    next();
  });
}
```

### 2. Security Headers (Helmet)

```bash
npm install helmet
```

```typescript
import helmet from 'helmet';

app.use(helmet());
```

### 3. Rate Limiting

```bash
npm install express-rate-limit
```

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

app.use('/api/v1', limiter);
```

### 4. CORS Configuration

```typescript
import cors from 'cors';

const corsOptions = {
  origin: ['https://yourdomain.com', 'https://www.yourdomain.com'],
  credentials: true,
};

app.use(cors(corsOptions));
```

### 5. Environment Variable Validation

```typescript
// src/config/environments.ts
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'SENDGRID_API_KEY',
  'DO_SPACES_KEY',
  'DO_SPACES_SECRET',
];

requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
});
```

---

## CI/CD Pipeline

### GitHub Actions

`.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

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
      - run: npm install
      - run: npm test
        env:
          MONGO_URI: mongodb://localhost:27017/yooop_test
          JWT_SECRET: ${{ secrets.JWT_SECRET }}

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '22'
      - run: npm install
      - run: npm run build

      # Deploy to your platform (example: Heroku)
      - uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
          heroku_app_name: yooop-api
          heroku_email: ${{ secrets.HEROKU_EMAIL }}
```

---

## Post-Deployment

### 1. Verify Deployment

```bash
# Health check
curl https://api.yourdomain.com/health

# API docs
curl https://api.yourdomain.com/api-docs

# Test endpoint
curl https://api.yourdomain.com/api/v1/
```

### 2. Database Seeding (if needed)

```typescript
// scripts/seed.ts
import { Template } from './src/models';

async function seed() {
  await Template.create([
    { templateName: 'welcome', templateId: 'd-xxx' },
    { templateName: 'resetPassword', templateId: 'd-yyy' },
  ]);
  console.log('Seeding complete');
}

seed();
```

### 3. Monitor Logs

```bash
# Heroku
heroku logs --tail

# AWS
eb logs --tail

# Docker
docker logs -f yooop-api

# DigitalOcean
doctl apps logs <app-id> --tail
```

### 4. Performance Testing

```bash
# Install Apache Bench
brew install ab

# Test endpoint
ab -n 1000 -c 10 https://api.yourdomain.com/api/v1/posts
```

---

## Troubleshooting

### Application Won't Start

**Check:**

1. Environment variables set correctly
2. MongoDB connection string valid
3. Port not already in use
4. Build completed successfully (`dist/` folder exists)

**Logs:**

```bash
# Check application logs
tail -f error.log

# Check for missing dependencies
npm install
```

---

### Database Connection Failed

**Check:**

1. MongoDB URI format correct
2. IP address whitelisted (Atlas)
3. Database user credentials correct
4. Network connectivity

**Test Connection:**

```bash
mongosh "your_mongodb_uri"
```

---

### 502 Bad Gateway

**Possible Causes:**

1. Application crashed
2. Port mismatch
3. Health check failing

**Solution:**

```bash
# Check if app is running
ps aux | grep node

# Restart application
# Check logs for errors
```

---

### High Memory Usage

**Solutions:**

1. Check for memory leaks
2. Increase server resources
3. Optimize database queries
4. Add connection pooling limits

```typescript
// Limit MongoDB connections
mongoose.connect(uri, {
  maxPoolSize: 10,
});
```

---

## Rollback Plan

### Quick Rollback

```bash
# Heroku
heroku rollback

# AWS Elastic Beanstalk
eb deploy --version previous-version

# Docker
docker run previous-image-tag

# Git
git revert HEAD
git push origin main
```

---

## Scaling

### Horizontal Scaling

1. **Load Balancer:** Distribute requests across multiple instances
2. **Stateless Design:** JWT auth enables easy scaling
3. **Shared Database:** All instances connect to same MongoDB
4. **Shared Storage:** DigitalOcean Spaces accessible from all instances

### Vertical Scaling

1. **Increase Server Resources:** More CPU, RAM
2. **Optimize Code:** Improve performance
3. **Database Optimization:** Indexes, query optimization
4. **Caching Layer:** Redis for session/data caching

---

## Summary

**Deployment Checklist:**

- [ ] Code tested and building successfully
- [ ] Environment variables configured
- [ ] MongoDB database set up and connected
- [ ] SendGrid configured and tested
- [ ] DigitalOcean Spaces configured
- [ ] HTTPS enabled
- [ ] Security measures implemented
- [ ] Monitoring and logging configured
- [ ] Health checks working
- [ ] CI/CD pipeline set up
- [ ] Documentation updated
- [ ] Team notified of deployment

**Post-Deployment:**

- [ ] Verify all endpoints working
- [ ] Test authentication flow
- [ ] Test file uploads
- [ ] Test email sending
- [ ] Monitor logs for errors
- [ ] Set up alerts for critical errors
- [ ] Document any production-specific configuration

Your Yooop API is now production-ready! 🚀
