import request from 'supertest';
import app from '../../app'; // adjust path as needed
import { createUser } from '../helpers/userHelper';
import { createPost } from '../helpers/postHelper';

describe('GET /post/:postId/repost', () => {
  it('Should successfully return list of users who reposted the post', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
      repostsBy: [user._id],
    });
    const res = await request(app)
      .get(`/post/${post._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.message).toEqual('Successfully returned list of users who reposted the post');
  });
});
