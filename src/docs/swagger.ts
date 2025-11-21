import swaggerJSDoc from 'swagger-jsdoc';
import userPaths from './userPaths';
import authPaths from './authPaths';
import postPaths from './postPaths';
import uploadPaths from './uploadPaths';
import experiencePaths from './experiencePaths';

import { components } from './components';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Yooop API Documentation',
      version: '1.0.0',
      description:
        'API documentation for Yooop, a social media platform for sharing and discovering content.',
    },
    servers: [
      {
        url: '/api/v1',
      },
    ],
    paths: {
      ...authPaths,
      ...userPaths,
      ...experiencePaths,
      ...postPaths,
      ...uploadPaths,
    },
    components: {
      ...components,
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
