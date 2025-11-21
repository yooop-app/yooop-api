// src/docs/components.ts

import { industries, industryRoles, postEventTypes } from '../models';

/**
 * Models from the database are defined here for use in Swagger documentation.
 */
export const components = {
  schemas: {
    UserModel: {
      type: 'object',
      properties: {
        _id: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
        },
        name: {
          type: 'string',
          example: 'John Doe',
        },
        email: {
          type: 'string',
          format: 'email',
          example: 'johndoe@example.com',
        },
        bio: {
          type: 'string',
          nullable: true,
          example: 'Software engineer with 10 years of experience.',
        },
        avatarUrl: {
          type: 'string',
          nullable: true,
          example: 'https://example.com/avatar.jpg',
        },
        resetToken: {
          type: 'string',
          nullable: true,
          example: 'abcdef1234567890abcdef1234567890',
        },
        industry: {
          type: 'string',
          nullable: true,
          enum: industries,
          example: 'Software Development',
        },
        industryRoles: {
          type: 'array',
          items: {
            type: 'string',
            enum: industryRoles,
          },
          nullable: true,
          example: ['Software Engineer'],
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-22T18:25:43.511Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-23T18:25:43.511Z',
        },
      },
    },
    UserSummaryModel: {
      type: 'object',
      properties: {
        _id: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
        },
        name: {
          type: 'string',
          example: 'John Doe',
        },
        avatarUrl: {
          type: 'string',
          nullable: true,
          example: 'https://example.com/avatar.jpg',
        },
        industry: {
          type: 'string',
          nullable: true,
          enum: industries,
          example: 'Software Development',
        },
        industryRoles: {
          type: 'array',
          items: {
            type: 'string',
            enum: industryRoles,
          },
          nullable: true,
          example: ['Software Engineer'],
        },
        locationName: {
          type: 'string',
          nullable: true,
          example: 'San Francisco, CA',
        },
        companyName: {
          type: 'string',
          nullable: true,
          example: 'Tech Corp',
        },
      },
    },
    PostModel: {
      type: 'object',
      properties: {
        _id: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
        },
        author: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
          $ref: '#/components/schemas/UserModel',
        },
        isPostByAdmin: {
          type: 'boolean',
          example: false,
        },
        type: {
          type: 'string',
          enum: ['post', 'event', 'job', 'funding'],
          example: 'event',
        },
        title: {
          type: 'string',
          example: 'Exciting Tech Event',
        },
        content: {
          type: 'string',
          example:
            'Join us for an exciting tech event where we discuss the latest trends in technology.',
        },
        mediaUrls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
          example: ['https://example.com/image1.jpg', 'https://example.com/image2.jpg'],
        },
        videoUrl: {
          type: 'string',
          format: 'uri',
          example: 'https://youtube.com/12ne9812182s',
        },
        logoUrl: {
          type: 'string',
          format: 'uri',
          example: 'https://example.com/logo.png',
        },
        urls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
          example: ['https://example.com/job-posting', 'https://example.com/apply'],
        },
        companyName: {
          type: 'string',
          example: 'Tech Company Inc.',
        },
        startDate: {
          type: 'string',
          format: 'date',
          example: '2024-07-01',
        },
        endDate: {
          type: 'string',
          format: 'date',
          example: '2024-07-02',
        },
        startTime: {
          type: 'string',
          example: '10:00',
        },
        endTime: {
          type: 'string',
          example: '16:00',
        },
        eventType: {
          type: 'string',
          enum: postEventTypes,
          example: 'On-site',
        },
        locationName: {
          type: 'string',
          example: '123 Tech Street, Silicon Valley, CA',
        },
        availableSeats: {
          type: 'integer',
          minimum: 0,
          example: 100,
        },
        attendees: {
          type: 'array',
          items: { $ref: '#/components/schemas/UserSummaryModel' },
        },
        commentCount: {
          type: 'integer',
          example: 5,
        },
        likes: {
          type: 'array',
          items: { $ref: '#/components/schemas/UserSummaryModel' },
        },
        likeCount: {
          type: 'integer',
          example: 10,
        },
        repost: {
          type: 'string',
          $ref: '#/components/schemas/PostModel',
        },
        repostsBy: {
          type: 'array',
          items: { $ref: '#/components/schemas/UserSummaryModel' },
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-22T18:25:43.511Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-23T18:25:43.511Z',
        },
      },
    },
    FundingPost: {
      type: 'object',
      required: ['type', 'title', 'content', 'urls'],
      properties: {
        type: {
          type: 'string',
          enum: ['funding'],
          example: 'funding',
        },
        title: {
          type: 'string',
          example: 'Series A Funding Announcement',
        },
        content: {
          type: 'string',
          example: 'We are excited to announce our $10M Series A funding round...',
        },
        urls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
          minItems: 1,
          example: [
            'https://company.com/blog/funding-announcement',
            'https://techcrunch.com/article',
          ],
        },
        logoUrl: {
          type: 'string',
          format: 'uri',
          example: 'https://example.com/company-logo.png',
        },
        mediaUrls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
          example: ['https://example.com/funding-image.jpg'],
        },
        videoUrl: {
          type: 'string',
          format: 'uri',
          example: 'https://youtube.com/funding-video',
        },
      },
    },
    RegularPost: {
      type: 'object',
      required: ['type', 'title', 'content'],
      properties: {
        type: {
          type: 'string',
          enum: ['post', 'event', 'job', 'funding'], // assuming all types
        },
        title: { type: 'string' },
        content: { type: 'string' },
        mediaUrls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
        },
        videoUrl: {
          type: 'string',
          format: 'uri',
        },
      },
    },
    EventPost: {
      allOf: [
        { $ref: '#/components/schemas/RegularPost' },
        {
          type: 'object',
          required: ['startDate', 'startTime', 'eventType', 'availableSeats'],
          properties: {
            startDate: { type: 'string', format: 'date' },
            endDate: { type: 'string', format: 'date' },
            startTime: { type: 'string' }, // Optional: use regex for HH:mm
            endTime: { type: 'string' },
            eventType: {
              type: 'string',
              enum: postEventTypes, // replace with actual values from `postEventTypes`
            },
            locationName: { type: 'string' },
            availableSeats: { type: 'integer', minimum: 0 },
          },
        },
      ],
    },
    JobPost: {
      type: 'object',
      required: ['type', 'title', 'content', 'urls'],
      properties: {
        type: {
          type: 'string',
          enum: ['job'],
          example: 'job',
        },
        title: {
          type: 'string',
          example: 'Senior Software Engineer',
        },
        content: {
          type: 'string',
          example: 'We are looking for an experienced software engineer to join our team...',
        },
        urls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
          minItems: 1,
          example: [
            'https://company.com/careers/senior-engineer',
            'https://linkedin.com/jobs/123456',
          ],
        },
        logoUrl: {
          type: 'string',
          format: 'uri',
          example: 'https://example.com/company-logo.png',
        },
        mediaUrls: {
          type: 'array',
          items: { type: 'string', format: 'uri' },
          example: ['https://example.com/office-image.jpg'],
        },
        videoUrl: {
          type: 'string',
          format: 'uri',
          example: 'https://youtube.com/company-culture-video',
        },
      },
    },
    UserUpdateModel: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          example: 'Jane Doe',
        },
        bio: {
          type: 'string',
          nullable: true,
          example: 'Senior software engineer with a passion for open source.',
        },
        avatarUrl: {
          type: 'string',
          nullable: true,
          example: 'https://example.com/avatar.jpg',
        },
        locationName: {
          type: 'string',
          nullable: true,
          example: 'San Francisco, CA',
        },
        industry: {
          type: 'string',
          nullable: true,
          enum: industries,
          example: 'Software Development',
        },
        industryRoles: {
          type: 'array',
          items: {
            type: 'string',
            enum: industryRoles,
          },
          nullable: true,
          example: ['Software Engineer'],
        },
      },
    },
    ExperienceModel: {
      type: 'object',
      properties: {
        _id: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
        },
        user: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
          $ref: '#/components/schemas/UserModel',
        },
        title: {
          type: 'string',
          example: 'Software Engineer at Tech Company',
        },
        description: {
          type: 'string',
          example: 'Worked on developing scalable web applications.',
        },
        locationName: {
          type: 'string',
          nullable: true,
          example: 'Remote',
        },
        currentWorkplace: {
          type: 'boolean',
          example: false,
        },
        companyName: {
          type: 'string',
          example: 'Tech Company',
        },
        startDate: {
          type: 'string',
          format: 'date',
          example: '2020-01-01',
        },
        endDate: {
          type: 'string',
          format: 'date',
          nullable: true,
          example: '2021-01-01',
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-22T18:25:43.511Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-23T18:25:43.511Z',
        },
      },
    },
    CreateAndEditExperienceRequest: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          example: 'Senior Software Engineer at Tech Company',
        },
        description: {
          type: 'string',
          example: 'Leading a team of developers to build scalable applications.',
        },
        locationName: {
          type: 'string',
          example: 'San Francisco, CA',
        },
        companyName: {
          type: 'string',
          example: 'Tech Company',
        },
        currentWorkplace: {
          type: 'boolean',
          example: true,
        },
        startDate: {
          type: 'string',
          format: 'date',
          example: '2020-01-01',
        },
        endDate: {
          type: 'string',
          format: 'date',
          nullable: true,
          example: '2022-01-01',
        },
      },
    },
    CommentModel: {
      type: 'object',
      properties: {
        _id: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
        },
        post: {
          type: 'string',
          example: '60c72b2f9b1e8b001c8e4d3a',
        },
        author: {
          type: 'string',
          $ref: '#/components/schemas/UserSummaryModel',
        },
        content: {
          type: 'string',
          example: 'This is a great post! Thanks for sharing.',
        },
        createdAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-22T18:25:43.511Z',
        },
        updatedAt: {
          type: 'string',
          format: 'date-time',
          example: '2024-06-23T18:25:43.511Z',
        },
      },
    },
  },
};
