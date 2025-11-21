import { api } from '../setup';
import { createPost } from '../helpers/postHelper';
import { createUser } from '../helpers/userHelper';
import { faker } from '@faker-js/faker';
import { Post } from '../../models';

describe('POST /posts/:postId/likes', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.post('/posts/123456789012/likes').expect(401);
  });

  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .post(`/posts/${faker.number.int()}/likes`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return not acceptable for type="job"', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'job',
      author: user._id,
    });
    const res = await api
      .post(`/posts/${post._id}/likes`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('Likes are not allowed on this type of post');
  });

  it('Should successfully like the post', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    const res = await api
      .post(`/posts/${post._id}/likes`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.message).toEqual('Successfully liked the post');
    const updatedPost = await Post.findOne({ _id: post._id }).lean();
    expect(updatedPost).toHaveProperty('likes');
    expect(Array.isArray(updatedPost?.likes)).toBe(true);
    const likes = updatedPost?.likes || [];
    expect(likes.map((id) => id.toString())).toContain(user._id.toString());
  });

  it('Should successfully unlike the post', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
      likes: [user._id],
    });
    const res = await api
      .post(`/posts/${post._id}/likes`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.message).toEqual('Successfully unliked the post');
    const updatedPost = await Post.findOne({ _id: post._id }).lean();
    expect(updatedPost).toHaveProperty('likes');
    expect(Array.isArray(updatedPost?.likes)).toBe(true);
    expect(updatedPost?.likes?.length).toEqual(0);
  });
});
