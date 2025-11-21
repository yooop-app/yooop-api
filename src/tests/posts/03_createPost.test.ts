import { api } from '../setup';
import { faker } from '@faker-js/faker';
import { createUser } from '../helpers/userHelper';
import { postEventTypes } from '../../models';

describe('POST /posts', () => {
  it('Should return 400 for invalid post type', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'invalidType', // Invalid post type
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('must be one of');
  });
  it('Should return 400 for missing required fields', async () => {
    const { token } = await createUser({});
    const body = {
      type: 'post', // Missing title and content
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"title" is required. "content" is required');
  });
  it('Should return 401 for unauthorized access', async () => {
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'post',
    };
    const res = await api.post('/posts').send(body);
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('message', 'No authorization token was found');
  });
  // Type "post" tests
  it('Should create a post (type="post") with valid data', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'post',
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('message', 'Successfully created post');
    expect(res.body.results).toHaveProperty('_id');
    expect(res.body.results.title).toBe(body.title);
    expect(res.body.results.content).toBe(body.content);
    expect(res.body.results.type).toBe(body.type);
  });
  it('Should return validation error for missing title field (type="post")', async () => {
    const { token } = await createUser({});
    const body = {
      type: 'post',
      content: faker.lorem.paragraphs(),
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"title" is required');
  });
  it('Should return validation error for missing content field (type="post")', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      type: 'post',
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"content" is required');
  });
  // Type "event" tests
  it('Should create a post (type="event") with valid data', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'event',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000).toISOString(), // 1 day later
      startTime: '10:00 AM',
      endTime: '2:00 PM',
      eventType: postEventTypes[0],
      locationName: faker.location.street(),
      availableSeats: 100,
      mediaUrls: [faker.image.url()],
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('message', 'Successfully created post');
    expect(res.body.results).toHaveProperty('_id');
    expect(res.body.results.title).toBe(body.title);
    expect(res.body.results.content).toBe(body.content);
    expect(res.body.results.type).toBe(body.type);
    expect(res.body.results.startDate).toBe(body.startDate);
    expect(res.body.results.endDate).toBe(body.endDate);
    expect(res.body.results.startTime).toBe(body.startTime);
    expect(res.body.results.endTime).toBe(body.endTime);
    expect(res.body.results.eventType).toBe(body.eventType);
    expect(res.body.results.locationName).toBe(body.locationName);
    expect(res.body.results.availableSeats).toBe(body.availableSeats);
    expect(res.body.results.mediaUrls[0]).toEqual(body.mediaUrls[0]);
  });
  it('Should return validation error for missing startDate field (type="event")', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'event',
      endDate: new Date(Date.now() + 86400000).toISOString(), // 1 day later
      startTime: '10:00 AM',
      endTime: '2:00 PM',
      eventType: postEventTypes[0], // 'On site' or 'Offline'
      locationName: faker.location.street(),
      availableSeats: 100,
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"startDate" is required');
  });
  it('Should return validation error for missing startTime field (type="event")', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'event',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000).toISOString(), // 1 day later
      endTime: '2:00 PM',
      eventType: postEventTypes[0], // 'On site' or 'Offline'
      locationName: faker.location.street(),
      availableSeats: 100,
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"startTime" is required');
  });
  it('Should return validation error for missing eventType field (type="event")', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'event',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000).toISOString(), // 1 day later
      startTime: '10:00 AM',
      endTime: '2:00 PM',
      locationName: faker.location.street(),
      availableSeats: 100,
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"eventType" is required');
  });
  it('Should return validation error for missing availableSeats field (type="event")', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'event',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000).toISOString(), // 1 day later
      startTime: '10:00 AM',
      endTime: '2:00 PM',
      eventType: postEventTypes[0], // 'On site' or 'Offline'
      locationName: faker.location.street(),
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message', '"availableSeats" is required');
  });
  // Type "job" tests
  it('Should create a post (type="job") with valid data including urls', async () => {
    const { token } = await createUser({});
    const urls = [faker.internet.url(), faker.internet.url()];
    const body = {
      type: 'job',
      title: 'Senior Software Engineer',
      content: faker.lorem.paragraphs(),
      logoUrl: faker.image.url(),
      urls: urls,
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('message', 'Successfully created post');
    expect(res.body.results).toHaveProperty('_id');
    expect(res.body.results.title).toBe(body.title);
    expect(res.body.results.content).toBe(body.content);
    expect(res.body.results.type).toBe('job');
    expect(res.body.results.urls).toEqual(urls);
    expect(res.body.results.logoUrl).toBe(body.logoUrl);
  });
  it('Should return validation error for missing urls field (type="job")', async () => {
    const { token } = await createUser({});
    const body = {
      type: 'job',
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('"urls" is required');
  });
  it('Should return validation error for empty urls array (type="job")', async () => {
    const { token } = await createUser({});
    const body = {
      type: 'job',
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      urls: [],
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('"urls" must contain at least 1 items');
  });
  // Type "funding" tests
  it('Should create a post (type="funding") with valid data including urls', async () => {
    const { token } = await createUser({});
    const urls = [faker.internet.url()];
    const body = {
      title: 'Series A Funding Announcement',
      content: faker.lorem.paragraphs(),
      type: 'funding',
      logoUrl: faker.image.url(),
      urls: urls,
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('message', 'Successfully created post');
    expect(res.body.results).toHaveProperty('_id');
    expect(res.body.results.title).toBe(body.title);
    expect(res.body.results.content).toBe(body.content);
    expect(res.body.results.type).toBe('funding');
    expect(res.body.results.urls).toEqual(urls);
    expect(res.body.results.logoUrl).toBe(body.logoUrl);
  });
  it('Should return validation error for missing urls field (type="funding")', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      content: faker.lorem.paragraphs(),
      type: 'funding',
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(406);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('"urls" is required');
  });
  it('Should create a post (type="funding") with urls containing www.usnews.com', async () => {
    const { token } = await createUser({});
    const urls = [
      'https://www.usnews.com/news/best-states/articles/funding-announcement',
      'https://www.usnews.com/education/best-colleges/articles/college-funding',
    ];
    const body = {
      title: 'Major Funding Round Announced',
      content: faker.lorem.paragraphs(),
      type: 'funding',
      logoUrl: faker.image.url(),
      urls: urls,
    };
    const res = await api.post('/posts').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('message', 'Successfully created post');
    expect(res.body.results).toHaveProperty('_id');
    expect(res.body.results.title).toBe(body.title);
    expect(res.body.results.content).toBe(body.content);
    expect(res.body.results.type).toBe('funding');
    expect(res.body.results.urls).toEqual(urls);
    expect(res.body.results.logoUrl).toBe(body.logoUrl);
    // Verify URLs contain www.usnews.com
    expect(res.body.results.urls[0]).toContain('www.usnews.com');
    expect(res.body.results.urls[1]).toContain('www.usnews.com');
  });
});
