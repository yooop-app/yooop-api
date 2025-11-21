import mongoose from 'mongoose';
import { ENV } from '../config/environments';

const MONGO_URI = process.env.MONGO_URI || '';

if (!MONGO_URI) {
  throw new Error('❌ MONGO_URI is not defined in environment variables');
}

// Avoid multiple connections in dev (for hot-reload)
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB using Mongoose.
 * Caches the connection to avoid multiple connections in development.
 * @returns {Promise<mongoose.Connection>} The Mongoose connection.
 */
export const connectToDatabase = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGO_URI, {
        bufferCommands: false,
      })
      .then((mongoose) => {
        if (ENV.NODE_ENV !== 'test') {
          console.log('✅ Yooop-API connected to MongoDB', MONGO_URI);
        }
        return mongoose;
      })
      .catch((err) => {
        console.error('❌ Yooop-API - MongoDB connection error:', err);
        process.exit(1);
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

/**
 * Disconnect from MongoDB.
 * Closes the connection and clears the cached connection.
 */
export const disconnectFromDatabase = async () => {
  if (cached.conn) {
    await mongoose.connection.close();
    cached.conn = null;
  }
};

/**
 * Drop the current database.
 * Useful for testing purposes to ensure a clean state.
 */
export const dropDatabase = async () => {
  if (cached.conn && ENV.NODE_ENV === 'test') {
    await mongoose.connection.dropDatabase();
  }
};
