import { api } from '../setup';
import { createAdmin } from '../helpers/adminHelper';
import { createUser } from '../helpers/userHelper';
import { createPost } from '../helpers/postHelper';
import { Post } from '../../models';

describe('DELETE /posts/:postId', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.delete('/posts/123456789012').expect(401);
  });

  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .delete(`/posts/${Math.random().toString(36).substring(7)}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return forbidden error when trying to delete post which is not mine', async () => {
    const { user: admin } = await createAdmin({});
    const { token } = await createUser({});
    const post = await createPost({
      type: 'post',
      isPostByAdmin: true,
      author: admin._id,
    });
    const res = await api
      .delete(`/posts/${post._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    expect(res.body.message).toEqual('You do not have permission to delete this post');
  });

  it('Should successfully delete my post', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    await api.delete(`/posts/${post._id}`).set('Authorization', `Bearer ${token}`).expect(204);
    const postDeleted = await Post.findOne({ _id: post._id });
    expect(postDeleted).toBeNull();
  });
});
