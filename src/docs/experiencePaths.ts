// src/docs/experiencePaths.ts

const experiencePaths = {
  '/experiences': {
    post: {
      tags: ['Experiences'],
      security: [{ bearerAuth: [] }],
      summary: 'Create a new experience',
      description: 'Create a new experience for the authenticated user.',
      operationId: 'createExperience',
      requestBody: {
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/CreateAndEditExperienceRequest',
            },
          },
        },
        required: true,
      },
      responses: {
        201: {
          description: 'Successfully created experience',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ExperienceModel',
              },
            },
          },
        },
        400: {
          description: 'Bad request',
        },
        401: {
          description: 'Unauthorized',
        },
      },
    },
    get: {
      tags: ['Experiences'],
      security: [{ bearerAuth: [] }],
      summary: 'Get my experiences',
      description: 'Fetch a list of my experiences',
      operationId: 'getAllExperiences',
      responses: {
        200: {
          description: 'Successfully returned my list of experiences',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: {
                  $ref: '#/components/schemas/ExperienceModel',
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized',
        },
      },
    },
  },
  '/experiences/{experienceId}': {
    patch: {
      tags: ['Experiences'],
      security: [{ bearerAuth: [] }],
      summary: 'Edit an experience',
      description: 'Edit an existing experience by ID for the authenticated user.',
      operationId: 'editExperience',
      parameters: [
        {
          name: 'experienceId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
        },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/CreateAndEditExperienceRequest',
            },
          },
        },
        required: true,
      },
      responses: {
        200: {
          description: 'Successfully edited experience',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ExperienceModel',
              },
            },
          },
        },
        400: {
          description: 'Bad request',
        },
        401: {
          description: 'Unauthorized',
        },
        404: {
          description: 'Experience not found',
        },
      },
    },
    delete: {
      tags: ['Experiences'],
      security: [{ bearerAuth: [] }],
      summary: 'Delete an experience',
      description: 'Delete my existing experience by ID',
      operationId: 'deleteExperience',
      parameters: [
        {
          name: 'experienceId',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
          },
        },
      ],
      responses: {
        200: {
          description: 'Successfully deleted experience',
        },
        401: {
          description: 'Unauthorized',
        },
        404: {
          description: 'Experience not found or you do not have permission to delete it',
        },
      },
    },
  },
};

export default experiencePaths;
