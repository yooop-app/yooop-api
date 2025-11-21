import { api } from '../setup';
import { createPost } from '../helpers/postHelper';
import { createUser } from '../helpers/userHelper';
import { faker } from '@faker-js/faker';
import { Post } from '../../models';
import { Types } from 'mongoose';

describe('POST /posts/:postId/repost', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.post('/posts/123456789012/repost').expect(401);
  });

  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .post(`/posts/${faker.number.int()}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return not found if post does not exist', async () => {
    const { token } = await createUser({});
    const fakeId = new Types.ObjectId();
    const res = await api
      .post(`/posts/${fakeId}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
    expect(res.body.message).toEqual('Post not found');
  });

  it('Should return not acceptable for type="job"', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'job',
      author: user._id,
    });
    const res = await api
      .post(`/posts/${post._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('Reposting job posts is not allowed');
  });

  it('Should return not acceptable user tries to repost his own post', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: user._id,
    });
    const res = await api
      .post(`/posts/${post._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('You cannot repost your own post');
  });

  it('Should return conflict when trying to repost the same original post twice', async () => {
    const { token } = await createUser({});
    const { user } = await createUser({});

    const originalPost = await createPost({
      type: 'post',
      author: user._id,
    });

    await api
      .post(`/posts/${originalPost._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const res = await api
      .post(`/posts/${originalPost._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(409);

    expect(res.body.message).toEqual('You already reposted this post');
  });

  it('Should resolve repost of a repost to the original post', async () => {
    const { token, user: repostingUser } = await createUser({});
    const { user: originalAuthor } = await createUser({});
    const { user: intermediateUser } = await createUser({});

    const originalPost = await createPost({
      type: 'post',
      author: originalAuthor._id,
    });

    const intermediateRepost = await createPost({
      type: 'post',
      author: intermediateUser._id,
      repost: originalPost._id,
    });

    const res = await api
      .post(`/posts/${intermediateRepost._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body.results.repost).toEqual(originalPost._id.toString());

    const updatedOriginal = await Post.findById(originalPost._id).lean();
    expect(updatedOriginal?.repostCount).toBe(1);
    expect(updatedOriginal?.repostsBy?.map((id) => id.toString())).toContain(
      repostingUser._id.toString(),
    );
  });

  it('Should successfully repost the post with content text', async () => {
    const { token, user: userReposting } = await createUser({});
    const { user: postAuthor } = await createUser({});
    const post = await createPost({
      type: 'post',
      author: postAuthor._id,
    });
    const content = 'This is a repost with content';
    const res = await api
      .post(`/posts/${post._id}/repost`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content })
      .expect(200);
    expect(res.body.message).toEqual('Successfully reposted the post');
    expect(res.body).toHaveProperty('results');
    const newPost = res.body.results;
    expect(newPost).toHaveProperty('repost');
    expect(newPost.repost).toEqual(post._id.toString());
    expect(newPost).toHaveProperty('author');
    expect(newPost.author).toEqual(userReposting._id.toString());
    expect(newPost).toHaveProperty('content', content);
    const originalPost = await Post.findOne({ _id: post._id }).lean();
    expect(originalPost).toHaveProperty('repostsBy');
    expect(originalPost?.repostCount).toBe(1);
    expect(Array.isArray(originalPost?.repostsBy)).toBe(true);
    const repostsBy = originalPost?.repostsBy || [];
    expect(repostsBy.map((id) => id.toString())).toContain(userReposting._id.toString());
  });
});
