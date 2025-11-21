import { Upload } from '@aws-sdk/lib-storage';
import { s3Client } from '../lib/spacesClient';
import { CustomError } from './CustomError';

/**
 * Uploads a file to DigitalOcean Spaces.
 * @param fileBuffer
 * @param key
 * @param contentType
 */
export const uploadToSpaces = async (fileBuffer: Buffer, key: string, contentType: string) => {
  if (process.env.NODE_ENV === 'test') {
    // In test environment, we skip the upload to avoid hitting the actual DigitalOcean Spaces
    return;
  }
  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: process.env.DO_SPACES_BUCKET_NAME || 'test',
      Key: key,
      Body: fileBuffer,
      ACL: 'public-read',
      ContentType: contentType,
    },
  });
  try {
    return await upload.done();
  } catch (error) {
    console.log('Error uploading file to DigitalOcean Spaces:', error);
    throw new CustomError('UPLOAD_FAILED', error instanceof Error ? error.message : String(error));
  }
};
