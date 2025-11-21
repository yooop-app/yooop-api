import { api } from '../setup';
import { createPost } from '../helpers/postHelper';
import { createUser } from '../helpers/userHelper';
import { createAdmin } from '../helpers/adminHelper';

describe('GET /posts/:postId', () => {
  it('Should successfully return post details (type="post", created by regular user)', async () => {
    const { user, token } = await createUser({});
    const post = await createPost({
      author: user._id,
      type: 'post',
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="post", created by admin)', async () => {
    const { token } = await createUser({});
    const { user: admin } = await createAdmin({});
    const post = await createPost({
      author: admin._id,
      type: 'post',
      isPostByAdmin: true,
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="event", created by regular user)', async () => {
    const { user, token } = await createUser({});
    const post = await createPost({
      author: user._id,
      type: 'event',
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('_id');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('startDate');
    expect(results.post).toHaveProperty('endDate');
    expect(results.post).toHaveProperty('startTime');
    expect(results.post).toHaveProperty('endTime');
    expect(results.post).toHaveProperty('locationName');
    expect(results.post).toHaveProperty('eventType');
    expect(results.post).toHaveProperty('availableSeats');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="event", created by admin)', async () => {
    const { token } = await createUser({});
    const { user: admin } = await createAdmin({});
    const post = await createPost({
      author: admin._id,
      type: 'event',
      isPostByAdmin: true,
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('_id');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('startDate');
    expect(results.post).toHaveProperty('endDate');
    expect(results.post).toHaveProperty('startTime');
    expect(results.post).toHaveProperty('endTime');
    expect(results.post).toHaveProperty('locationName');
    expect(results.post).toHaveProperty('eventType');
    expect(results.post).toHaveProperty('availableSeats');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="job", created by regular user)', async () => {
    const { user, token } = await createUser({});
    const post = await createPost({
      author: user._id,
      type: 'job',
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('_id');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('startDate');
    expect(results.post).toHaveProperty('endDate');
    expect(results.post).toHaveProperty('startTime');
    expect(results.post).toHaveProperty('endTime');
    expect(results.post).toHaveProperty('locationName');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="job", created by admin)', async () => {
    const { token } = await createUser({});
    const { user: admin } = await createAdmin({});
    const post = await createPost({
      author: admin._id,
      type: 'event',
      isPostByAdmin: true,
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('_id');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('startDate');
    expect(results.post).toHaveProperty('endDate');
    expect(results.post).toHaveProperty('startTime');
    expect(results.post).toHaveProperty('endTime');
    expect(results.post).toHaveProperty('locationName');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="funding", created by regular user)', async () => {
    const { user, token } = await createUser({});
    const post = await createPost({
      author: user._id,
      type: 'funding',
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('_id');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="funding", created by admin)', async () => {
    const { token } = await createUser({});
    const { user: admin } = await createAdmin({});
    const post = await createPost({
      author: admin._id,
      type: 'funding',
      isPostByAdmin: true,
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const results = res.body.results;
    expect(results).toHaveProperty('post');
    expect(results.post).toHaveProperty('_id');
    expect(results.post).toHaveProperty('title');
    expect(results.post).toHaveProperty('content');
    expect(results.post).toHaveProperty('type');
    expect(results.post).toHaveProperty('createdAt');
    expect(results.post).toHaveProperty('updatedAt');
    expect(results.post).toHaveProperty('author');
    expect(results.post.author).toHaveProperty('_id');
    expect(results.post.author).toHaveProperty('name');
    expect(results.post.author).toHaveProperty('avatarUrl');
    expect(results).toHaveProperty('comments');
    expect(Array.isArray(results.comments)).toBe(true);
    expect(res.body).toHaveProperty('message', 'Successfully returned post details');
  });
  it('Should successfully return post details (type="event")', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'event',
      author: user._id,
      attendees: [user._id],
    });
    const res = await api
      .get(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.message).toEqual('Successfully returned post details');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('post');
    const postDetails = res.body.results.post;
    expect(postDetails).toHaveProperty('_id', post._id.toString());
    expect(postDetails).toHaveProperty('title', post.title);
    expect(postDetails).toHaveProperty('content', post.content);
    expect(postDetails).toHaveProperty('attendees');
    expect(postDetails.attendees).toBeInstanceOf(Array);
    expect(postDetails.attendees[0]).toHaveProperty('_id', user._id.toString());
    expect(postDetails.attendees[0]).toHaveProperty('name', user.name);
    expect(postDetails.attendees[0]).toHaveProperty('avatarUrl', user.avatarUrl);
    expect(postDetails).toHaveProperty('type', 'event');
    expect(postDetails.author).toHaveProperty('_id', user._id.toString());
    expect(postDetails.author).toHaveProperty('name', user.name);
    expect(postDetails.author).toHaveProperty('avatarUrl', user.avatarUrl);
    expect(res.body.results).toHaveProperty('comments');
    expect(Array.isArray(res.body.results.comments)).toBe(true);
  });
});
