import { api } from '../setup';
import { createManyPosts } from '../helpers/postHelper';
import { createUser } from '../helpers/userHelper';
import { dropDatabase } from '../../lib/mongodb';

describe('GET /posts', () => {
  let token: string;
  let user: any;

  beforeAll(async () => {
    await dropDatabase();
    const userData = await createUser({});
    token = userData.token;
    user = userData.user;
    const count = 10;
    await createManyPosts({ author: user._id, count, type: 'post' });
  });
  it('Should successfully return posts', async () => {
    const res = await api.get('/posts').set('Authorization', `Bearer ${token}`).expect(200);
    res.body.results.forEach((post) => {
      expect(post).toHaveProperty('_id');
      expect(post).toHaveProperty('title');
      expect(post).toHaveProperty('content');
      expect(post).toHaveProperty('type');
      expect(post).toHaveProperty('createdAt');
      expect(post).toHaveProperty('updatedAt');
      expect(post).toHaveProperty('author');
      expect(post.author).toHaveProperty('_id');
      expect(post.author).toHaveProperty('name');
      expect(post.author).toHaveProperty('avatarUrl');
    });
    expect(res.body.results.length).toBeGreaterThan(0);
    expect(res.body).toHaveProperty('count');
    expect(typeof res.body.count).toBe('number');
    expect(res.body.count).toBeGreaterThan(0);
    expect(res.body).toHaveProperty('message', 'Successfully fetched all posts');
  });

  it('Should successfully return posts with pagination', async () => {
    const res = await api
      .get('/posts?skip=1&limit=5')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBeLessThanOrEqual(5);
    expect(res.body).toHaveProperty('count');
  });
  it('Should successfully return posts filtered by type', async () => {
    const count = 10;
    await createManyPosts({ author: user._id, count, type: 'funding' });
    const res = await api
      .get('/posts?type=funding')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBeLessThanOrEqual(10);
    expect(res.body).toHaveProperty('count');
    expect(res.body.count).toEqual(10);
    res.body.results.forEach((post) => {
      expect(post.type).toEqual('funding');
    });
  });
});
