// src/docs/postPaths.ts

const postPaths = {
  '/posts': {
    post: {
      summary: 'Create a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              oneOf: [
                {
                  $ref: '#/components/schemas/RegularPost',
                },
                {
                  $ref: '#/components/schemas/FundingPost',
                },
                {
                  $ref: '#/components/schemas/EventPost',
                },
                {
                  $ref: '#/components/schemas/JobPost',
                },
              ],
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Post created successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/PostModel',
              },
            },
          },
        },
        406: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Validation error',
                  },
                },
              },
            },
          },
        },
      },
    },
    get: {
      summary: 'Get all posts',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'skip',
          in: 'query',
          required: false,
          schema: {
            type: 'integer',
            default: 0,
          },
          description: 'Number of records to skip for pagination',
        },
        {
          name: 'limit',
          in: 'query',
          required: false,
          schema: {
            type: 'integer',
            default: 50,
          },
          description: 'Number of records to return for pagination',
        },
        {
          name: 'type',
          in: 'query',
          required: false,
          schema: {
            type: 'string',
            enum: ['post', 'event', 'job', 'funding'], // adjust based on actual types
          },
          description: 'Filter posts by type',
        },
      ],
      responses: {
        200: {
          description: 'Successfully returned posts',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully returned posts',
                  },
                  count: {
                    type: 'integer',
                    example: 100,
                  },
                  results: {
                    type: 'array',
                    items: {
                      $ref: '#/components/schemas/PostModel',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  '/posts/{postId}': {
    get: {
      summary: 'Get post by ID',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to retrieve',
        },
      ],
      responses: {
        200: {
          description: 'Successfully returned post details',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully returned post details',
                  },
                  results: {
                    type: 'object',
                    properties: {
                      post: { $ref: '#/components/schemas/PostModel' },
                      comments: {
                        type: 'array',
                        items: {
                          $ref: '#/components/schemas/CommentModel',
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
        },
      },
    },
    patch: {
      summary: 'Update a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to update',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              oneOf: [
                {
                  $ref: '#/components/schemas/RegularPost',
                },
                {
                  $ref: '#/components/schemas/EventPost',
                },
                {
                  $ref: '#/components/schemas/JobPost',
                },
                {
                  $ref: '#/components/schemas/FundingPost',
                },
              ],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Post updated successfully',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/PostModel',
              },
            },
          },
        },
        404: {
          description: 'Not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Post not found',
                  },
                },
              },
            },
          },
        },
        406: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                adminRestriction: {
                  summary: 'Post created by admin',
                  value: {
                    message: 'You cannot update a post created by an admin',
                  },
                },
                notAuthor: {
                  summary: 'User is not the author',
                  value: {
                    message: 'You are not the author',
                  },
                },
                validationError: {
                  summary: 'Validation error',
                  value: {
                    message: 'Validation failed for the provided data',
                  },
                },
              },
            },
          },
        },
      },
    },
    delete: {
      summary: 'Delete a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to delete',
        },
      ],
      responses: {
        204: {
          description: 'Successfully deleted post',
        },
        404: {
          description: 'Not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Post not found',
                  },
                },
              },
            },
          },
        },
        401: {
          description: 'Forbidden',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'You do not have permission to delete this post',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  '/posts/{postId}/attend': {
    post: {
      summary: 'Attend the event',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the event to attend',
        },
      ],
      responses: {
        200: {
          description: 'Successfully attended the event',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully attended the event',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Event not found',
                  },
                },
              },
            },
          },
        },
        406: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                notTypeEvent: {
                  summary: 'Not event type',
                  value: {
                    message: 'This post is not an event',
                  },
                },
                alreadyStarted: {
                  summary: 'Event already started',
                  value: {
                    message: 'Event has already started',
                  },
                },
                alreadyAttending: {
                  summary: 'Already attending',
                  value: {
                    message: 'You have already attended this event',
                  },
                },
                noSeatsLeft: {
                  summary: 'No seats left',
                  value: {
                    message: 'No available seats left',
                  },
                },
                validationError: {
                  summary: 'Validation error',
                  value: {
                    message: 'Validation failed for the provided data',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  '/posts/{postId}/comments': {
    post: {
      summary: 'Comment on a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to comment on',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                content: {
                  type: 'string',
                  example: 'This is a comment on the post.',
                },
              },
              required: ['content'],
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Successfully added comment',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully commented on the post',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Post not found',
                  },
                },
              },
            },
          },
        },
        406: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                notAcceptableType: {
                  summary: 'Not acceptable post type for comments',
                  value: {
                    message: 'Comments are not allowed on this type of post',
                  },
                },
                validationError: {
                  summary: 'Validation error',
                  value: {
                    message: 'Validation failed for the provided data. Ensure content is provided.',
                  },
                },
              },
            },
          },
        },
      },
    },
    get: {
      summary: 'Get comments of a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to get comments for',
        },
      ],
      responses: {
        200: {
          description: 'Successfully returned comments of the post',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully returned comments of the post',
                  },
                  results: {
                    type: 'array',
                    items: {
                      $ref: '#/components/schemas/CommentModel',
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Post not found',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  '/posts/{postId}/comments/{commentId}': {
    delete: {
      summary: 'Delete a comment on a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post',
        },
        {
          name: 'commentId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the comment to delete',
        },
      ],
      responses: {
        204: {
          description: 'Successfully deleted comment',
        },
        404: {
          description: 'Comment not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Comment not found',
                  },
                },
              },
            },
          },
        },
        403: {
          description: 'Forbidden - user is not the comment author',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'You do not have permission to delete this comment',
                  },
                },
              },
            },
          },
        },
        406: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                invalidPostId: {
                  summary: 'Invalid post ID format',
                  value: {
                    message: 'Invalid post ID format',
                  },
                },
                invalidCommentId: {
                  summary: 'Invalid comment ID format',
                  value: {
                    message: 'Invalid comment ID format',
                  },
                },
                commentMismatch: {
                  summary: 'Comment does not belong to post',
                  value: {
                    message: 'Comment does not belong to this post',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  '/post/:postId/likes': {
    post: {
      summary: 'Like a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to like',
        },
      ],
      responses: {
        200: {
          description: 'Post liked successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully liked the post',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
        },
      },
    },
    get: {
      summary: 'Get likes of a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to get likes for',
        },
      ],
      responses: {
        200: {
          description: 'Successfully returned likes of the post',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully returned likes of the post',
                  },
                  results: {
                    type: 'array',
                    items: {
                      $ref: '#/components/schemas/UserSummaryModel',
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
        },
      },
    },
  },
  '/posts/{postId}/repost': {
    post: {
      summary: 'Repost a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to repost',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                content: {
                  type: 'string',
                  example: 'Check out this post!',
                },
              },
              required: ['content'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Post reposted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully reposted the post',
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
        },
      },
    },
    get: {
      summary: 'Get list of reposts for a post',
      tags: ['Post'],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: 'postId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
          description: 'ID of the post to get reposts for',
        },
      ],
      responses: {
        200: {
          description: 'Successfully returned reposts of the post',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully returned reposts of the post',
                  },
                  results: {
                    type: 'array',
                    items: {
                      $ref: '#/components/schemas/UserSummaryModel',
                    },
                  },
                },
              },
            },
          },
        },
        404: {
          description: 'Post not found',
        },
      },
    },
  },
};

export default postPaths;
