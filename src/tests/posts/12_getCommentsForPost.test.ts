import request from 'supertest';
import app from '../../app'; // adjust path as needed
import { createUser } from '../helpers/userHelper';
import { createPost } from '../helpers/postHelper';
import { Comment } from '../../models';

describe('GET /post/:postId/comments', () => {
  it('Should successfully return list of post comments', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    await Comment.insertMany([
      {
        post: post._id,
        author: user._id,
        content: 'This is a test comment',
      },
      {
        post: post._id,
        author: user._id,
        content: 'This is a test comment',
      },
    ]);

    const res = await request(app)
      .get(`/post/${post._id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.message).toEqual('Successfully returned list of comments on the post');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBe(2);
  });
});
