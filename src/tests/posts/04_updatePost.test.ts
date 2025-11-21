import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { createPost } from '../helpers/postHelper';
import { createAdmin } from '../helpers/adminHelper';
import { postEventTypes } from '../../models';

describe('PATCH /posts/:postId', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.patch('/posts/123456789012').expect(401);
  });
  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .patch(`/posts/${Math.random().toString(36).substring(7)}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });
  it('Should return not found if user is not the author (type="post")', async () => {
    const { user } = await createUser({});
    const { token } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    const updatedPost = {
      title: 'Updated Post Title',
      content: 'This is the updated content of the post.',
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(406);
    expect(res.body.message).toEqual('You are not the author');
  });
  it('Should return not acceptable if author is admin (type="post")', async () => {
    const { user: admin } = await createAdmin({});
    const { token } = await createUser({});
    const post = await createPost({
      type: 'post',
      isPostByAdmin: true,
      author: admin._id,
    });
    const updatedPost = {
      title: 'Updated Post Title',
      content: 'This is the updated content of the post.',
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(406);
    expect(res.body.message).toEqual('You cannot update a post created by an admin');
  });
  it('Should successfully update post (type="post")', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    const updatedPost = {
      title: 'Updated Post Title',
      content: 'This is the updated content of the post.',
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(200);

    expect(res.body.message).toEqual('Successfully updated the post');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('_id', post._id.toString());
    expect(res.body.results).toHaveProperty('title', updatedPost.title);
    expect(res.body.results).toHaveProperty('content', updatedPost.content);
  });
  it('Should return not acceptable for sending startDate and endDate (type="post")', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    const updatedPost = {
      title: 'Updated Post Title',
      content: 'This is the updated content of the post.',
      startDate: new Date(),
      endDate: new Date(),
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(406);
    expect(res.body.message).toEqual('"startDate" is not allowed, "endDate" is not allowed');
  });
  it('Should successfully update post (type="event")', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'event',
      author: user._id,
    });
    const updatedPost = {
      title: 'Updated Event Title',
      content: 'This is the updated content of the event.',
      startDate: new Date(),
      endDate: new Date(),
      startTime: '10AM',
      endTime: '5PM',
      locationName: 'New Location',
      eventType: postEventTypes[0],
      availableSeats: 50,
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(200);
    expect(res.body.message).toEqual('Successfully updated the post');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('_id', post._id.toString());
    expect(res.body.results).toHaveProperty('title', updatedPost.title);
    expect(res.body.results).toHaveProperty('content', updatedPost.content);
    expect(res.body.results).toHaveProperty('startDate', updatedPost.startDate.toISOString());
    expect(res.body.results).toHaveProperty('endDate', updatedPost.endDate.toISOString());
    expect(res.body.results).toHaveProperty('startTime', updatedPost.startTime);
    expect(res.body.results).toHaveProperty('endTime', updatedPost.endTime);
    expect(res.body.results).toHaveProperty('locationName', updatedPost.locationName);
    expect(res.body.results).toHaveProperty('eventType', updatedPost.eventType);
    expect(res.body.results).toHaveProperty('availableSeats', updatedPost.availableSeats);
  });
  it('Should successfully update post (type="job") including urls', async () => {
    const { token, user } = await createUser({});
    const initialUrls = ['https://example.com/job1'];
    const post = await createPost({
      type: 'job',
      author: user._id,
      urls: initialUrls,
    });
    const updatedUrls = ['https://example.com/job1-updated', 'https://example.com/job2'];
    const updatedPost = {
      title: 'Updated Job Title',
      content: 'This is the updated job description.',
      urls: updatedUrls,
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(200);
    expect(res.body.message).toEqual('Successfully updated the post');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('_id', post._id.toString());
    expect(res.body.results).toHaveProperty('title', updatedPost.title);
    expect(res.body.results).toHaveProperty('content', updatedPost.content);
    expect(res.body.results).toHaveProperty('urls');
    expect(res.body.results.urls).toEqual(updatedUrls);
  });
  it('Should successfully update post (type="funding") including urls', async () => {
    const { token, user } = await createUser({});
    const initialUrls = ['https://example.com/funding1'];
    const post = await createPost({
      type: 'funding',
      author: user._id,
      urls: initialUrls,
    });
    const updatedUrls = ['https://example.com/funding-announcement'];
    const updatedPost = {
      title: 'Series B Funding Update',
      content: 'Updated funding announcement details.',
      urls: updatedUrls,
    };
    const res = await api
      .patch(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedPost)
      .expect(200);
    expect(res.body.message).toEqual('Successfully updated the post');
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('_id', post._id.toString());
    expect(res.body.results).toHaveProperty('title', updatedPost.title);
    expect(res.body.results).toHaveProperty('content', updatedPost.content);
    expect(res.body.results).toHaveProperty('urls');
    expect(res.body.results.urls).toEqual(updatedUrls);
  });
});
