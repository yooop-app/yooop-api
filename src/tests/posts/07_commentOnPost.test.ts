import { api } from '../setup';
import { createPost } from '../helpers/postHelper';
import { createUser } from '../helpers/userHelper';
import { faker } from '@faker-js/faker';
import { Comment, Post } from '../../models';

describe('POST /posts/:postId/comments', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.post('/posts/123456789012/comments').expect(401);
  });

  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .post(`/posts/${faker.number.int()}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return not acceptable if post type is "job"', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'job',
      author: user._id,
    });
    const res = await api
      .post(`/posts/${post._id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'This is a comment' })
      .expect(406);
    expect(res.body.message).toEqual('Comments are not allowed on this type of post');
  });

  it('Should return not acceptable if content not provided', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    const res = await api
      .post(`/posts/${post._id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: '' })
      .expect(406);
    expect(res.body.message).toEqual('"content" is not allowed to be empty');
  });

  it('Should successfully comment on post', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'event', author: user._id });
    const res = await api
      .post(`/posts/${post._id}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'This is a comment' })
      .expect(201);
    expect(res.body.message).toEqual('Successfully commented on the post');
    const [comment, postUpdated] = await Promise.all([
      Comment.findOne({ post: post._id }),
      Post.findOne({ _id: post._id }),
    ]);
    expect(comment).toHaveProperty('author', user._id);
    expect(comment).toHaveProperty('content', 'This is a comment');
    expect(comment).toHaveProperty('post', post._id);
    expect(postUpdated).toHaveProperty('commentCount', 1);
  });
});
