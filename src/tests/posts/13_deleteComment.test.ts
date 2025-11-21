import { api } from '../setup';
import { createPost } from '../helpers/postHelper';
import { createUser } from '../helpers/userHelper';
import { faker } from '@faker-js/faker';
import { Comment, Post } from '../../models';

describe('DELETE /posts/:postId/comments/:commentId', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.delete('/posts/123456789012/comments/123456789012').expect(401);
  });

  it('Should return not acceptable for invalid postId', async () => {
    const { token } = await createUser({});
    await api
      .delete(`/posts/${faker.number.int()}/comments/123456789012345678901234`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return not acceptable for invalid commentId', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'post', author: user._id });
    await api
      .delete(`/posts/${post._id}/comments/${faker.number.int()}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
  });

  it('Should return not found if comment does not exist', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'post', author: user._id });
    const fakeCommentId = '123456789012345678901234';
    const res = await api
      .delete(`/posts/${post._id}/comments/${fakeCommentId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
    expect(res.body.message).toEqual('Comment not found');
  });

  it('Should return not acceptable if comment does not belong to the post', async () => {
    const { token, user } = await createUser({});
    const post1 = await createPost({ type: 'post', author: user._id });
    const post2 = await createPost({ type: 'event', author: user._id });

    // Create a comment on post1
    const comment = await new Comment({
      post: post1._id,
      author: user._id,
      content: 'This is a comment on post1',
    }).save();

    // Try to delete the comment from post2
    const res = await api
      .delete(`/posts/${post2._id}/comments/${comment._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(406);
    expect(res.body.message).toEqual('Comment does not belong to this post');
  });

  it('Should return forbidden if user is not the author of the comment', async () => {
    const { token: token1, user: user1 } = await createUser({});
    const { token: token2 } = await createUser({});
    const post = await createPost({ type: 'post', author: user1._id });

    // User 1 creates a comment
    const comment = await new Comment({
      post: post._id,
      author: user1._id,
      content: 'This is a comment by user1',
    }).save();

    await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } });

    // User 2 tries to delete user1's comment
    const res = await api
      .delete(`/posts/${post._id}/comments/${comment._id}`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(403);
    expect(res.body.message).toEqual('You do not have permission to delete this comment');
  });

  it('Should successfully delete comment by author and decrement commentCount', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'post', author: user._id });

    // Create a comment
    const comment = await new Comment({
      post: post._id,
      author: user._id,
      content: 'This is a comment to be deleted',
    }).save();

    // Increment comment count manually
    await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } });

    // Verify initial state
    const postBefore = await Post.findById(post._id);
    expect(postBefore?.commentCount).toBe(1);

    // Delete the comment
    await api
      .delete(`/posts/${post._id}/comments/${comment._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);

    // Verify comment is deleted
    const deletedComment = await Comment.findById(comment._id);
    expect(deletedComment).toBeNull();

    // Verify commentCount is decremented
    const postAfter = await Post.findById(post._id);
    expect(postAfter?.commentCount).toBe(0);
  });

  it('Should successfully delete one of multiple comments and decrement commentCount correctly', async () => {
    const { token, user } = await createUser({});
    const post = await createPost({ type: 'event', author: user._id });

    // Create multiple comments
    const comment1 = await new Comment({
      post: post._id,
      author: user._id,
      content: 'First comment',
    }).save();

    const comment2 = await new Comment({
      post: post._id,
      author: user._id,
      content: 'Second comment',
    }).save();

    const comment3 = await new Comment({
      post: post._id,
      author: user._id,
      content: 'Third comment',
    }).save();

    // Set commentCount to 3
    await Post.updateOne({ _id: post._id }, { $set: { commentCount: 3 } });

    // Verify initial state
    const postBefore = await Post.findById(post._id);
    expect(postBefore?.commentCount).toBe(3);

    // Delete the second comment
    await api
      .delete(`/posts/${post._id}/comments/${comment2._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);

    // Verify only comment2 is deleted
    const [deletedComment, existingComment1, existingComment3] = await Promise.all([
      Comment.findById(comment2._id),
      Comment.findById(comment1._id),
      Comment.findById(comment3._id),
    ]);

    expect(deletedComment).toBeNull();
    expect(existingComment1).not.toBeNull();
    expect(existingComment3).not.toBeNull();

    // Verify commentCount is decremented to 2
    const postAfter = await Post.findById(post._id);
    expect(postAfter?.commentCount).toBe(2);
  });
});
