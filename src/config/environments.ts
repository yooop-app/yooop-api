import path from 'path';
import dotenv from 'dotenv';

// Load the correct development.env file based on NODE_ENV
const envPath = path.join(__dirname, `./environments/${process.env.NODE_ENV || 'development'}.env`);
dotenv.config({ path: envPath });

// Define and export your environment variables
export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3001', 10),
  EMAIL_FROM: process.env.EMAIL_FROM || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  MONGO_URI: process.env.MONGO_URI || '',
  SENDGRID_API_KEY: process.env.SENDGRID_API_KEY,
  WEB_URL: process.env.WEB_URL || '',
  API_URL: process.env.API_URL || '',
  DO_SPACES_KEY: process.env.DO_SPACES_KEY || '',
  DO_SPACES_SECRET: process.env.DO_SPACES_SECRET || '',
  DO_SPACES_REGION: process.env.DO_SPACES_REGION || 'nyc3',
  DO_SPACES_ENDPOINT: process.env.DO_SPACES_ENDPOINT || 'nyc3.digitaloceanspaces.com',
  DO_SPACES_BUCKET_NAME: process.env.DO_SPACES_BUCKET_NAME || 'test',
  CURRENT_TERMS_VERSION: process.env.CURRENT_TERMS_VERSION || '1.0',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
};
