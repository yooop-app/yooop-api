import app from '../app'; // adjust if you export app from index
import request from 'supertest';
import { connectToDatabase, disconnectFromDatabase, dropDatabase } from '../lib/mongodb'; // Push the schema to the test database before any tests run

// Push the schema to the test database before any tests run
beforeAll(async () => {
  await connectToDatabase();
  await dropDatabase();
});

afterAll(async () => {
  await dropDatabase();
  await disconnectFromDatabase();
});

export const api = request(app);
