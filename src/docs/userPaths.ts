// src/docs/userPaths.ts
import { industries, industryRoles } from '../models';

const userPaths = {
  '/users': {
    get: {
      summary: 'Get all users',
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'skip',
          in: 'query',
          required: false,
          schema: { type: 'integer', default: 0 },
        },
        {
          name: 'limit',
          in: 'query',
          required: false,
          schema: { type: 'integer', default: 20 },
        },
        {
          name: 'search',
          in: 'query',
          required: false,
          schema: { type: 'string' },
        },
        {
          name: 'industries',
          in: 'query',
          required: false,
          schema: {
            type: 'array',
            items: { type: 'string', enum: industries },
          },
        },
        {
          name: 'industryRoles',
          in: 'query',
          required: false,
          schema: {
            type: 'array',
            items: { type: 'string', enum: industryRoles },
          },
        },
      ],
      responses: {
        200: {
          description: 'List of users',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/UserModel' },
              },
            },
          },
        },
      },
    },
  },
  '/users/{userId}': {
    get: {
      summary: 'Get user by ID',
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'userId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      responses: {
        200: {
          description: 'User details',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully returned user profile',
                  },
                  results: {
                    type: 'object',
                    properties: {
                      user: { $ref: '#/components/schemas/UserModel' },
                      posts: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/PostModel' },
                      },
                      experiences: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/ExperienceModel' },
                      },
                      currentWorkplace: { $ref: '#/components/schemas/ExperienceModel' },
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
        },
      },
    },
  },
  '/users/{userId}/experiences': {
    get: {
      summary: "Get a user's experiences",
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'userId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        {
          name: 'skip',
          in: 'query',
          required: false,
          schema: { type: 'integer', default: 0 },
        },
        {
          name: 'limit',
          in: 'query',
          required: false,
          schema: { type: 'integer', default: 20 },
        },
      ],
      responses: {
        200: {
          description: "List of user's experiences",
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  results: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/ExperienceModel' },
                  },
                  count: { type: 'integer' },
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
        },
      },
    },
  },
  '/users/{userId}/posts': {
    get: {
      summary: "Get a user's posts",
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'userId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
        {
          name: 'skip',
          in: 'query',
          required: false,
          schema: { type: 'integer', default: 0 },
        },
        {
          name: 'limit',
          in: 'query',
          required: false,
          schema: { type: 'integer', default: 20 },
        },
        {
          name: 'type',
          in: 'query',
          required: false,
          schema: {
            type: 'string',
            enum: ['text', 'image', 'video', 'link'],
          },
        },
      ],
      responses: {
        200: {
          description: "List of user's posts",
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  results: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/PostModel' },
                  },
                  count: { type: 'integer' },
                },
              },
            },
          },
        },
        404: {
          description: 'User not found',
        },
      },
    },
  },
  '/profile': {
    get: {
      summary: 'Get my profile',
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'My profile details',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserModel' },
            },
          },
        },
      },
    },
    patch: {
      summary: 'Update my profile',
      tags: ['User'],
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UserUpdateModel' },
          },
        },
      },
      responses: {
        200: {
          description: 'Profile updated successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserModel' },
            },
          },
        },
      },
    },
    delete: {
      summary: 'Delete my profile',
      security: [{ bearerAuth: [] }],
      tags: ['User'],
      responses: {
        204: { description: 'Profile deleted successfully' },
      },
    },
  },
};

export default userPaths;
