import { Request, Response } from 'express';
import { CustomError } from '../utils/CustomError';
import { v4 as uuidv4 } from 'uuid';
import { uploadToSpaces } from '../utils/uploadFile';

export const uploadFile = async (req: Request, res: Response) => {
  if (!req.file) {
    throw new CustomError('MISSING_PARAMETERS', 'No file was provided for upload');
  }

  const file = req.file;
  const { buffer, mimetype, originalname } = req.file;

  if (!buffer || !mimetype || !originalname) {
    throw new CustomError(
      'MISSING_PARAMETERS',
      'File buffer, mimetype, or originalname is missing',
    );
  }

  const key = `${uuidv4()}-${file.originalname}`;
  await uploadToSpaces(buffer, key, mimetype);

  // Stripping the protocol from the endpoint URL
  // This is necessary to ensure the URL is formatted correctly for DigitalOcean Spaces
  const endpoint = process.env.DO_SPACES_ENDPOINT?.replace(/^https?:\/\//, '');
  const url = `https://${process.env.DO_SPACES_BUCKET_NAME}.${endpoint}/${key}`;

  return res.status(200).send({
    message: 'Successfully uploaded file',
    results: url,
  });
};
