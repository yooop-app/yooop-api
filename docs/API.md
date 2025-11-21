# API Documentation

Complete API reference for Yooop API v1.

**Base URL:** `/api/v1`

**Interactive Documentation:** `/api-docs` (Swagger UI)

---

## Table of Contents

- [Authentication](#authentication)
- [Authentication Endpoints](#authentication-endpoints)
- [User Endpoints](#user-endpoints)
- [Post Endpoints](#post-endpoints)
- [Experience Endpoints](#experience-endpoints)
- [Upload Endpoints](#upload-endpoints)
- [Error Codes](#error-codes)

---

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer {your-jwt-token}
```

### Token Information

- **Expiration:** 2 hours
- **Refresh:** Use `/refresh-token` endpoint
- **Format:** JWT (HS256)

---

## Authentication Endpoints

### Register User

Register a new user account.

**Endpoint:** `POST /register`

**Authentication:** Not required

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Response:** `201 Created`

```json
{
  "message": "User registered successfully. Please check your email to activate your account.",
  "results": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "john@example.com"
  }
}
```

**Notes:**

- User account is created as inactive
- Activation email is sent to the provided email
- Password is hashed with bcrypt (10 rounds)

---

### Login

Authenticate and receive JWT token.

**Endpoint:** `POST /login`

**Authentication:** Not required

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Successfully logged in",
  "results": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "isActive": true,
    "avatarUrl": "https://example.com/avatar.jpg"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**

- `401` - Invalid credentials
- `401` - Account not activated

---

### Activate Account

Activate user account via email link.

**Endpoint:** `GET /activate/:activationToken`

**Authentication:** Not required

**Response:** HTML page confirming activation

---

### Forgot Password

Request password reset email.

**Endpoint:** `POST /forgot-password`

**Authentication:** Not required

**Request Body:**

```json
{
  "email": "john@example.com"
}
```

**Response:** `200 OK`

```json
{
  "message": "Password reset email sent"
}
```

---

### Reset Password

Reset password using token from email.

**Endpoint:** `PATCH /reset-password/:resetToken`

**Authentication:** Not required

**Request Body:**

```json
{
  "newPassword": "NewSecurePassword123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Password reset successfully"
}
```

---

### Change Password

Change password for authenticated user.

**Endpoint:** `PATCH /change-password`

**Authentication:** Required

**Request Body:**

```json
{
  "oldPassword": "OldPassword123",
  "newPassword": "NewPassword123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Password changed successfully"
}
```

**Errors:**

- `401` - Old password incorrect

---

### Refresh Token

Refresh JWT token without re-login.

**Endpoint:** `POST /refresh-token`

**Authentication:** Not required (uses existing token)

**Request Body:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`

```json
{
  "message": "Token refreshed successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Accept Terms

Accept terms and conditions.

**Endpoint:** `POST /accept-terms`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Terms accepted successfully"
}
```

**Notes:**

- Records timestamp and version of terms accepted
- Version is controlled by `CURRENT_TERMS_VERSION` environment variable

---

## User Endpoints

### Get My Profile

Get authenticated user's profile.

**Endpoint:** `GET /profile`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Profile retrieved successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "bio": "Software Engineer",
    "phone": "+1234567890",
    "avatarUrl": "https://example.com/avatar.jpg",
    "industry": "IT",
    "industryRole": "Software Developer",
    "locationName": "San Francisco, CA",
    "isActive": true,
    "termsAccepted": true,
    "termsAcceptedAt": "2025-01-15T10:30:00.000Z",
    "termsAcceptedVersion": "1.0",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

### Update Profile

Update authenticated user's profile.

**Endpoint:** `PATCH /profile`

**Authentication:** Required

**Request Body:** (all fields optional)

```json
{
  "name": "John Smith",
  "bio": "Senior Software Engineer",
  "phone": "+1234567890",
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "industry": "IT",
  "industryRole": "Senior Software Developer",
  "locationName": "New York, NY"
}
```

**Response:** `200 OK`

```json
{
  "message": "Profile updated successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Smith",
    "bio": "Senior Software Engineer",
    ...
  }
}
```

**Available Industries:** IT, Healthcare, Finance, Education, Retail, Manufacturing, Transportation, Real Estate, Media, Hospitality, Agriculture, Energy, Telecommunications, Construction, Legal Services, Consulting, Non-profit, Government, Aerospace, Automotive, Biotechnology, Chemical, Defense, E-commerce, Entertainment, Fashion, Food & Beverage, Gaming, Insurance, Logistics, Marketing, Mining, Pharmaceutical, Publishing, Sports, Tourism, Utilities, Veterinary, Waste Management, Wholesale

**Available Industry Roles:** 158+ roles including CEO, CTO, Software Developer, Product Manager, UX Designer, Data Scientist, etc.

---

### Delete Profile

Delete authenticated user's account.

**Endpoint:** `DELETE /profile`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Profile deleted successfully"
}
```

**Notes:**

- Cascades deletion to all user's posts, experiences, comments
- Removes user references from likes, reposts, attendees

---

### Get All Users

Get paginated list of users with optional filters.

**Endpoint:** `GET /users`

**Authentication:** Required

**Query Parameters:**

- `skip` (optional): Number of records to skip (default: 0)
- `limit` (optional): Number of records to return (default: 10)
- `search` (optional): Search by name or email
- `industries` (optional): Comma-separated list of industries
- `industryRoles` (optional): Comma-separated list of roles

**Example:**

```
GET /users?skip=0&limit=20&search=john&industries=IT,Healthcare&industryRoles=Software Developer
```

**Response:** `200 OK`

```json
{
  "message": "Users retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "avatarUrl": "https://example.com/avatar.jpg",
      "industry": "IT",
      "industryRole": "Software Developer",
      "locationName": "San Francisco, CA"
    }
  ],
  "count": 1
}
```

---

### Get User by ID

Get detailed user information including posts and experiences.

**Endpoint:** `GET /users/:userId`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "User retrieved successfully",
  "results": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "bio": "Software Engineer",
      "avatarUrl": "https://example.com/avatar.jpg",
      "industry": "IT",
      "industryRole": "Software Developer",
      "locationName": "San Francisco, CA",
      "createdAt": "2025-01-01T00:00:00.000Z"
    },
    "posts": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "title": "My First Post",
        "content": "Hello World!",
        "type": "post",
        "likeCount": 5,
        "commentCount": 2,
        "createdAt": "2025-01-15T10:00:00.000Z"
      }
    ],
    "experiences": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "title": "Software Engineer",
        "companyName": "Tech Corp",
        "locationName": "San Francisco, CA",
        "startDate": "2020-01-01T00:00:00.000Z",
        "currentWorkplace": true
      }
    ],
    "currentWorkplace": {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Software Engineer",
      "companyName": "Tech Corp",
      "locationName": "San Francisco, CA",
      "startDate": "2020-01-01T00:00:00.000Z",
      "currentWorkplace": true
    }
  }
}
```

---

### Get User Experiences

Get paginated list of user's work experiences.

**Endpoint:** `GET /users/:userId/experiences`

**Authentication:** Required

**Query Parameters:**

- `skip` (optional): Number of records to skip
- `limit` (optional): Number of records to return

**Response:** `200 OK`

```json
{
  "message": "Experiences retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "user": "507f1f77bcf86cd799439011",
      "title": "Software Engineer",
      "companyName": "Tech Corp",
      "locationName": "San Francisco, CA",
      "startDate": "2020-01-01T00:00:00.000Z",
      "endDate": null,
      "currentWorkplace": true,
      "createdAt": "2020-01-01T00:00:00.000Z",
      "updatedAt": "2020-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Get User Posts

Get paginated list of user's posts.

**Endpoint:** `GET /users/:userId/posts`

**Authentication:** Required

**Query Parameters:**

- `skip` (optional): Number of records to skip
- `limit` (optional): Number of records to return

**Response:** `200 OK`

```json
{
  "message": "Posts retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "author": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "avatarUrl": "https://example.com/avatar.jpg"
      },
      "title": "My First Post",
      "content": "Hello World!",
      "type": "post",
      "likeCount": 5,
      "commentCount": 2,
      "createdAt": "2025-01-15T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

## Post Endpoints

### Get All Posts

Get paginated list of all posts.

**Endpoint:** `GET /posts`

**Authentication:** Required

**Query Parameters:**

- `skip` (optional): Number of records to skip
- `limit` (optional): Number of records to return

**Response:** `200 OK`

```json
{
  "message": "Posts retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "author": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "avatarUrl": "https://example.com/avatar.jpg"
      },
      "title": "My First Post",
      "content": "Hello World!",
      "type": "post",
      "mediaUrls": ["https://example.com/image.jpg"],
      "likeCount": 5,
      "commentCount": 2,
      "repostCount": 1,
      "createdAt": "2025-01-15T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

### Get Post by ID

Get detailed post information including comments.

**Endpoint:** `GET /posts/:postId`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Post retrieved successfully",
  "results": {
    "post": {
      "_id": "507f1f77bcf86cd799439012",
      "author": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "avatarUrl": "https://example.com/avatar.jpg"
      },
      "title": "My First Post",
      "content": "Hello World!",
      "type": "post",
      "mediaUrls": ["https://example.com/image.jpg"],
      "likeCount": 5,
      "commentCount": 2,
      "repostCount": 1,
      "createdAt": "2025-01-15T10:00:00.000Z"
    },
    "comments": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "author": {
          "_id": "507f1f77bcf86cd799439015",
          "name": "Jane Smith",
          "avatarUrl": "https://example.com/jane.jpg"
        },
        "content": "Great post!",
        "createdAt": "2025-01-15T11:00:00.000Z"
      }
    ]
  }
}
```

**Response for Job Post:** `200 OK`

```json
{
  "message": "Post retrieved successfully",
  "results": {
    "post": {
      "_id": "507f1f77bcf86cd799439020",
      "author": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Hiring Manager",
        "avatarUrl": "https://example.com/avatar.jpg"
      },
      "title": "Senior Software Engineer",
      "content": "Join our team...",
      "type": "job",
      "urls": ["https://company.com/careers"],
      "logoUrl": "https://example.com/logo.png",
      "createdAt": "2025-01-15T10:00:00.000Z"
    },
    "comments": []
  }
}
```

**Notes:**

- Event posts include `attendees` array
- Comments array is empty for job posts (comments not allowed)

---

### Create Post

Create a new post (type: post, event, job, or funding).

**Endpoint:** `POST /posts`

**Authentication:** Required

**Request Body (Regular Post):**

```json
{
  "type": "post",
  "title": "My Post Title",
  "content": "Post content here...",
  "mediaUrls": ["https://example.com/image1.jpg", "https://example.com/image2.jpg"],
  "videoUrl": "https://example.com/video.mp4",
  "urls": ["https://example.com"]
}
```

**Request Body (Event):**

```json
{
  "type": "event",
  "title": "Tech Conference 2025",
  "content": "Join us for an amazing tech conference!",
  "startDate": "2025-06-01T09:00:00.000Z",
  "endDate": "2025-06-03T18:00:00.000Z",
  "startTime": "09:00",
  "endTime": "18:00",
  "eventType": "On-site",
  "locationName": "San Francisco Convention Center",
  "availableSeats": 500,
  "mediaUrls": ["https://example.com/event-banner.jpg"],
  "logoUrl": "https://example.com/logo.png",
  "urls": ["https://techconf2025.com"]
}
```

**Request Body (Job Posting):**

```json
{
  "type": "job",
  "title": "Senior Software Engineer",
  "content": "We're hiring a Senior Software Engineer to join our growing team. The ideal candidate has 5+ years of experience...",
  "urls": ["https://company.com/careers/senior-engineer", "https://linkedin.com/jobs/123456"],
  "logoUrl": "https://example.com/company-logo.png",
  "mediaUrls": ["https://example.com/office-photo.jpg"],
  "videoUrl": "https://youtube.com/company-culture"
}
```

**Request Body (Funding Announcement):**

```json
{
  "type": "funding",
  "title": "Series A Funding Announcement",
  "content": "We're excited to announce our $10M Series A funding round led by XYZ Ventures...",
  "urls": ["https://startup.com/blog/series-a", "https://techcrunch.com/funding-news"],
  "logoUrl": "https://example.com/startup-logo.png",
  "mediaUrls": ["https://example.com/team-photo.jpg"]
}
```

**Response:** `201 Created`

```json
{
  "message": "Post created successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439012",
    "author": "507f1f77bcf86cd799439011",
    "type": "post",
    "title": "My Post Title",
    "content": "Post content here...",
    "mediaUrls": ["https://example.com/image1.jpg"],
    "likeCount": 0,
    "commentCount": 0,
    "repostCount": 0,
    "createdAt": "2025-01-15T10:00:00.000Z"
  }
}
```

**Event Types:**

- `On-site` - Physical event
- `Online` - Virtual event
- `On-site & online` - Hybrid event

**Validation Rules:**

- `type` is required (must be: post, event, job, or funding)
- `title` and `content` are required for all types
- **Events** require: `startDate`, `endDate`, `startTime`, `endTime`, `eventType`, `availableSeats`
- **Events** optionally include: `locationName` (for on-site events)
- **Jobs and Funding** require: `urls` array (minimum 1 URL)
- **Jobs and Funding** optionally include: `logoUrl`, `mediaUrls`, `videoUrl`
- Jobs and funding posts cannot be liked or commented on
- Job posts support applications via `/posts/:postId/apply` endpoint

---

### Update Post

Update an existing post (author only).

**Endpoint:** `PATCH /posts/:postId`

**Authentication:** Required

**Request Body:** (all fields optional, same structure as create)

```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "mediaUrls": ["https://example.com/new-image.jpg"]
}
```

**Response:** `200 OK`

```json
{
  "message": "Post updated successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Updated Title",
    "content": "Updated content...",
    ...
  }
}
```

**Errors:**

- `403` - Not the post author

---

### Delete Post

Delete a post (author only).

**Endpoint:** `DELETE /posts/:postId`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Post deleted successfully"
}
```

**Notes:**

- Cascades deletion to all comments on the post
- Deletes all reposts of this post
- For deleted original posts with reposts, pulls author from `repostedBy` array

**Errors:**

- `403` - Not the post author

---

### Like/Unlike Post

Toggle like on a post.

**Endpoint:** `POST /posts/:postId/likes`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Post liked successfully"
}
```

or

```json
{
  "message": "Post unliked successfully"
}
```

**Notes:**

- Cannot like job posts
- Automatically toggles (if already liked, will unlike)
- Updates `likeCount` and `likes[]` array

**Errors:**

- `400` - Cannot like job posts

---

### Get Post Likes

Get list of users who liked a post.

**Endpoint:** `GET /post/:postId/likes`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Likes retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Jane Smith",
      "avatarUrl": "https://example.com/jane.jpg"
    }
  ]
}
```

---

### Comment on Post

Add a comment to a post.

**Endpoint:** `POST /posts/:postId/comments`

**Authentication:** Required

**Request Body:**

```json
{
  "content": "Great post! Thanks for sharing."
}
```

**Response:** `201 Created`

```json
{
  "message": "Comment added successfully"
}
```

**Notes:**

- Cannot comment on job posts
- Updates `commentCount` on post

**Errors:**

- `400` - Cannot comment on job posts

---

### Get Post Comments

Get all comments for a post.

**Endpoint:** `GET /post/:postId/comments`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Comments retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "author": {
        "_id": "507f1f77bcf86cd799439015",
        "name": "Jane Smith",
        "avatarUrl": "https://example.com/jane.jpg"
      },
      "content": "Great post!",
      "createdAt": "2025-01-15T11:00:00.000Z"
    }
  ]
}
```

#### Delete Comment

Delete a comment on a post. Only the comment author can delete their own comment.

**Endpoint:** `DELETE /posts/:postId/comments/:commentId`

**Authentication:** Required

**Path Parameters:**

- `postId` (string): ID of the post
- `commentId` (string): ID of the comment to delete

**Response:** `204 No Content`

**Error Responses:**

- `404 Not Found`: Comment not found
- `403 Forbidden`: User is not the comment author
- `406 Not Acceptable`: Invalid post ID or comment ID format, or comment does not belong to the specified post

**Example Error Response (403):**

```json
{
  "errorCode": 5,
  "message": "You do not have permission to delete this comment",
  "timestamp": "2025-01-15T12:00:00.000Z"
}
```

**Notes:**

- Only the author of the comment can delete it
- Deleting a comment decrements the post's `commentCount` by 1
- The comment must belong to the specified post
- Returns 204 with no content on successful deletion

---

### Repost

Create a repost of an existing post.

**Endpoint:** `POST /posts/:postId/repost`

**Authentication:** Required

**Request Body:** (optional)

```json
{
  "content": "Check out this amazing post!"
}
```

**Response:** `201 Created`

```json
{
  "message": "Post reposted successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439016",
    "author": "507f1f77bcf86cd799439011",
    "repost": "507f1f77bcf86cd799439012",
    "content": "Check out this amazing post!",
    "createdAt": "2025-01-15T12:00:00.000Z"
  }
}
```

**Notes:**

- Cannot repost your own posts
- Updates `repostCount` and `repostsBy[]` on original post
- Prevents duplicate reposts by same user

**Errors:**

- `400` - Cannot repost your own post
- `409` - Already reposted this post

---

### Get Post Reposts

Get list of users who reposted a post.

**Endpoint:** `GET /post/:postId/repost`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Reposts retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Jane Smith",
      "avatarUrl": "https://example.com/jane.jpg"
    }
  ]
}
```

---

### Attend Event

RSVP to an event.

**Endpoint:** `POST /posts/:postId/attend`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Successfully registered for event"
}
```

**Notes:**

- Only works for posts with `type: "event"`
- Checks available seats before allowing attendance
- Updates `attendees[]` array

**Errors:**

- `400` - Not an event post
- `400` - Event is full (no available seats)
- `409` - Already registered for event

---

## Experience Endpoints

### Create Experience

Add a work experience to your profile.

**Endpoint:** `POST /experiences`

**Authentication:** Required

**Request Body:**

```json
{
  "title": "Software Engineer",
  "companyName": "Tech Corp",
  "locationName": "San Francisco, CA",
  "startDate": "2020-01-01T00:00:00.000Z",
  "endDate": null,
  "currentWorkplace": true
}
```

**Response:** `201 Created`

```json
{
  "message": "Experience created successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439013",
    "user": "507f1f77bcf86cd799439011",
    "title": "Software Engineer",
    "companyName": "Tech Corp",
    "locationName": "San Francisco, CA",
    "startDate": "2020-01-01T00:00:00.000Z",
    "endDate": null,
    "currentWorkplace": true,
    "createdAt": "2020-01-01T00:00:00.000Z"
  }
}
```

**Notes:**

- `endDate` should be `null` for current workplace
- Set `currentWorkplace: true` for current position

---

### Get My Experiences

Get all experiences for authenticated user.

**Endpoint:** `GET /experiences`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Experiences retrieved successfully",
  "results": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Software Engineer",
      "companyName": "Tech Corp",
      "locationName": "San Francisco, CA",
      "startDate": "2020-01-01T00:00:00.000Z",
      "currentWorkplace": true,
      "createdAt": "2020-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Update Experience

Update an existing experience.

**Endpoint:** `PATCH /experiences/:experienceId`

**Authentication:** Required

**Request Body:** (all fields optional)

```json
{
  "title": "Senior Software Engineer",
  "companyName": "Tech Corp",
  "locationName": "San Francisco, CA",
  "endDate": "2025-01-15T00:00:00.000Z",
  "currentWorkplace": false
}
```

**Response:** `200 OK`

```json
{
  "message": "Experience updated successfully",
  "results": {
    "_id": "507f1f77bcf86cd799439013",
    "title": "Senior Software Engineer",
    ...
  }
}
```

**Errors:**

- `403` - Not the experience owner

---

### Delete Experience

Delete an experience.

**Endpoint:** `DELETE /experiences/:experienceId`

**Authentication:** Required

**Response:** `200 OK`

```json
{
  "message": "Experience deleted successfully"
}
```

**Errors:**

- `403` - Not the experience owner

---

## Upload Endpoints

### Upload File

Upload a file to cloud storage.

**Endpoint:** `POST /uploads`

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Request Body:**

```
file: (binary file data)
```

**Response:** `200 OK`

```json
{
  "message": "File uploaded successfully",
  "results": {
    "url": "https://yooop-bucket.nyc3.digitaloceanspaces.com/abc123-filename.jpg"
  }
}
```

**Notes:**

- Maximum file size: 10MB
- Files stored with UUID prefix: `{uuid}-{originalname}`
- Stored in DigitalOcean Spaces (S3-compatible)
- Public read access
- Returns HTTPS URL for uploaded file

**Errors:**

- `400` - No file provided
- `500` - Upload failed

---

## Error Codes

All error responses follow this format:

```json
{
  "errorCode": 1,
  "message": "No authorization token was found",
  "timestamp": "2025-01-15T10:00:00.000Z"
}
```

### Error Code Reference

| Code | HTTP Status | Error Name           | Description                               |
| ---- | ----------- | -------------------- | ----------------------------------------- |
| 0    | 500         | INTERNAL_ERROR       | Internal server error                     |
| 1    | 401         | AUTHORIZATION_TOKEN  | Missing or invalid authorization token    |
| 2    | 400         | MISSING_PARAMETERS   | Required parameters missing               |
| 3    | 406         | NOT_ACCEPTABLE       | Request validation failed                 |
| 4    | 404         | NOT_FOUND            | Resource not found                        |
| 5    | 403         | FORBIDDEN            | Insufficient privileges                   |
| 6    | 401         | INVALID_CREDENTIALS  | Invalid email or password                 |
| 7    | 400         | EMAIL_ALREADY_IN_USE | Email already registered                  |
| 8    | 400         | BAD_REQUEST          | Malformed request                         |
| 9    | 500         | UPLOAD_FAILED        | File upload failed                        |
| 10   | 409         | CONFLICT             | Duplicate action (e.g., already reposted) |
| 11   | 401         | USER_NOT_FOUND       | User not found or inactive                |
| 100  | 401         | INVALID_TOKEN        | JWT token is invalid                      |
| 101  | 401         | TOKEN_EXPIRED        | JWT token has expired                     |
| 102  | 401         | JWT_MALFORMED        | JWT token is malformed                    |

### Common Error Scenarios

**Authentication Errors (401):**

- Missing Authorization header → Error code 1
- Invalid token signature → Error code 100
- Expired token → Error code 101
- Malformed token → Error code 102
- User not found or inactive → Error code 11

**Permission Errors (403):**

- Attempting to modify another user's resource → Error code 5

**Validation Errors (400, 406):**

- Missing required fields → Error code 2
- Invalid data format → Error code 3
- Invalid operation (e.g., like job post) → Error code 8

**Not Found (404):**

- Resource doesn't exist → Error code 4

---

## Rate Limiting

Currently, no rate limiting is implemented. Consider implementing rate limiting for production use.

---

## API Versioning

Current version: **v1**

API base path includes version: `/api/v1`

---

## Additional Notes

### Pagination

Most list endpoints support pagination via `skip` and `limit` query parameters:

- `skip`: Number of records to skip (default: 0)
- `limit`: Number of records per page (default: 10)

Response includes `count` field with total number of matching records.

### Filtering

Some endpoints support filtering:

- **Users:** Search by name/email, filter by industries and roles
- **Posts:** Currently no filters (can be extended)

### Population

Endpoints automatically populate related data:

- Posts include `author` object with name and avatar
- Comments include `author` object
- User detail endpoint includes posts and experiences

### Timestamps

All models include automatic `createdAt` and `updatedAt` timestamps.

### Soft Deletes

Currently not implemented. Deletes are permanent with cascading effects.
