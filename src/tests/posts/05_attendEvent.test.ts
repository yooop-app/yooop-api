import { api } from '../setup';
import { createPost } from '../helpers/postHelper';
import { createUser, createManyUsers } from '../helpers/userHelper';
import { faker } from '@faker-js/faker';
import { Post } from '../../models';

describe('POST /posts/:postId/attend', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.post('/posts/123456789012/attend').expect(401);
  });

  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .post(`/posts/${faker.number.int()}/attend`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return not acceptable if user already attending the event', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'event',
      author: user._id,
      attendees: [user._id],
    });
    const res = await api
      .post(`/posts/${post._id}/attend`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('You have already attended this event');
  });

  it('Should return error if post is not event', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'post', author: user._id });
    const res = await api
      .post(`/posts/${post._id}/attend`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('This post is not an event');
  });

  xit('Should return event has already started', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'event',
      author: user._id,
      startDate: faker.date.past(),
    });
    const res = await api
      .post(`/posts/${post._id}/attend`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('Event has already started');
  });

  it('Should return no more seats available', async () => {
    const { token, user } = await createUser({});
    const users = await createManyUsers(5);
    const post = await createPost({
      type: 'event',
      author: user._id,

      seatsAvailable: 5,
      attendees: users.map((u) => u._id),
    });
    const res = await api
      .post(`/posts/${post._id}/attend`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('No available seats left');
  });

  it('Should successfully attend the event', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'event', author: user._id });
    const res = await api
      .post(`/posts/${post._id}/attend`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.message).toEqual('Successfully attended the event');
    const event = await Post.findById(post._id);
    expect(event).toHaveProperty('attendees');
    expect(event?.attendees).toContainEqual(user._id);
  });
});
