// lib/spacesClient.ts
import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  region: process.env.DO_SPACES_REGION || 'nyc3', // default region, can be overridden by environment variable
  endpoint: process.env.DO_SPACES_ENDPOINT, //example 'https://nyc3.digitaloceanspaces.com',
  credentials: {
    accessKeyId: process.env.DO_SPACES_KEY!,
    secretAccessKey: process.env.DO_SPACES_SECRET!,
  },
});
