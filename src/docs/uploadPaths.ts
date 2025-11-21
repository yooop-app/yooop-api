// src/docs/uploadPaths.ts

const uploadPaths = {
  '/uploads': {
    post: {
      summary: 'Upload a file (form data)',
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                file: {
                  type: 'string',
                  format: 'binary',
                  description: 'File to be uploaded',
                },
              },
              required: ['file'],
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Successfully uploaded file',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Successfully uploaded file',
                  },
                  results: {
                    type: 'string',
                    format: 'uri',
                    example: 'https://example.com/path/to/uploaded/file.jpg',
                  },
                },
              },
            },
          },
        },
        400: {
          description: 'Missing parameters error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'No file was provided for upload',
                  },
                },
              },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'An error occurred while uploading the file',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

export default uploadPaths;
