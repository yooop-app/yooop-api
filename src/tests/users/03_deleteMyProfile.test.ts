import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { createPost } from '../helpers/postHelper';
import { Comment, Experience, Post, User } from '../../models';

describe('DELETE /profile', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.delete('/profile').expect(401);
  });

  it('Should successfully delete my profile', async () => {
    const { token } = await createUser({});
    const res = await api.delete('/profile').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body).toHaveProperty('message', 'Successfully deleted profile');
  });

  it('Should delete all user comments when deleting profile', async () => {
    // Create two users - one to be deleted, one to own the posts
    const { user: userToDelete, token } = await createUser({ createPosts: false });
    const { user: postOwner } = await createUser({ createPosts: false });

    // Create posts from the post owner
    const post1 = await createPost({ type: 'post', author: postOwner._id });
    const post2 = await createPost({ type: 'post', author: postOwner._id });

    // Create comments from the user to be deleted
    await Comment.create([
      { post: post1._id, author: userToDelete._id, content: 'Comment 1 on post 1' },
      { post: post1._id, author: userToDelete._id, content: 'Comment 2 on post 1' },
      { post: post2._id, author: userToDelete._id, content: 'Comment on post 2' },
    ]);

    // Verify comments were created
    const commentsBefore = await Comment.countDocuments({ author: userToDelete._id });
    expect(commentsBefore).toBe(3);

    // Delete the user profile
    await api.delete('/profile').set('Authorization', `Bearer ${token}`).expect(200);

    // Verify all comments by the deleted user are removed
    const commentsAfter = await Comment.countDocuments({ author: userToDelete._id });
    expect(commentsAfter).toBe(0);
  });

  it('Should decrement comment count on posts when deleting user with comments', async () => {
    // Create two users
    const { user: userToDelete, token } = await createUser({ createPosts: false });
    const { user: postOwner } = await createUser({ createPosts: false });

    // Create posts from the post owner
    const post1 = await createPost({ type: 'post', author: postOwner._id });
    const post2 = await createPost({ type: 'post', author: postOwner._id });

    // Create comments from the user to be deleted
    await Comment.create([
      { post: post1._id, author: userToDelete._id, content: 'Comment 1' },
      { post: post1._id, author: userToDelete._id, content: 'Comment 2' },
      { post: post2._id, author: userToDelete._id, content: 'Comment 3' },
    ]);

    // Update comment counts manually (simulating what the comment creation endpoint would do)
    await Post.updateOne({ _id: post1._id }, { $set: { commentCount: 2 } });
    await Post.updateOne({ _id: post2._id }, { $set: { commentCount: 1 } });

    // Verify initial comment counts
    const post1Before = await Post.findById(post1._id).lean();
    const post2Before = await Post.findById(post2._id).lean();
    expect(post1Before?.commentCount).toBe(2);
    expect(post2Before?.commentCount).toBe(1);

    // Delete the user profile
    await api.delete('/profile').set('Authorization', `Bearer ${token}`).expect(200);

    // Verify comment counts are decremented correctly
    const post1After = await Post.findById(post1._id).lean();
    const post2After = await Post.findById(post2._id).lean();
    expect(post1After?.commentCount).toBe(0);
    expect(post2After?.commentCount).toBe(0);
  });

  it('Should handle deletion when user has likes and reposts', async () => {
    // Create two users
    const { user: userToDelete, token } = await createUser({ createPosts: false });
    const { user: postOwner } = await createUser({ createPosts: false });

    // Create a post with likes and reposts from the user to be deleted
    const post = await createPost({
      type: 'post',
      author: postOwner._id,
      likes: [userToDelete._id],
      repostsBy: [userToDelete._id],
      repostCount: 1,
    });

    // Update like count manually
    await Post.updateOne({ _id: post._id }, { $set: { likeCount: 1 } });

    // Verify initial state
    const postBefore = await Post.findById(post._id).lean();
    expect(postBefore?.likes?.map((id) => id.toString())).toContain(userToDelete._id.toString());
    expect(postBefore?.likeCount).toBe(1);
    expect(postBefore?.repostsBy?.map((id) => id.toString())).toContain(
      userToDelete._id.toString(),
    );
    expect(postBefore?.repostCount).toBe(1);

    // Delete the user profile
    await api.delete('/profile').set('Authorization', `Bearer ${token}`).expect(200);

    // Verify likes and reposts are removed
    const postAfter = await Post.findById(post._id).lean();
    expect(postAfter?.likes?.map((id) => id.toString())).not.toContain(userToDelete._id.toString());
    expect(postAfter?.likeCount).toBe(0);
    expect(postAfter?.repostsBy?.map((id) => id.toString())).not.toContain(
      userToDelete._id.toString(),
    );
    expect(postAfter?.repostCount).toBe(0);
  });

  it('Should delete user posts, experiences, comments, likes, and reposts all together', async () => {
    // Create user with posts and experiences
    const { user, token } = await createUser({ createPosts: true, createExperiences: true });
    const { user: otherUser } = await createUser({ createPosts: false });

    // Create a post from another user
    const otherUserPost = await createPost({ type: 'post', author: otherUser._id });

    // User comments on other user's post
    await Comment.create({ post: otherUserPost._id, author: user._id, content: 'My comment' });
    await Post.updateOne({ _id: otherUserPost._id }, { $set: { commentCount: 1 } });

    // User likes other user's post
    await Post.updateOne(
      { _id: otherUserPost._id },
      { $push: { likes: user._id }, $set: { likeCount: 1 } },
    );

    // Delete the user profile
    await api.delete('/profile').set('Authorization', `Bearer ${token}`).expect(200);

    // Verify user is deleted
    const deletedUser = await User.findById(user._id);
    expect(deletedUser).toBeNull();

    // Verify user's posts are deleted
    const userPosts = await Post.countDocuments({ author: user._id });
    expect(userPosts).toBe(0);

    // Verify user's experiences are deleted
    const userExperiences = await Experience.countDocuments({ user: user._id });
    expect(userExperiences).toBe(0);

    // Verify user's comments are deleted
    const userComments = await Comment.countDocuments({ author: user._id });
    expect(userComments).toBe(0);

    // Verify other user's post comment count is decremented
    const otherPost = await Post.findById(otherUserPost._id).lean();
    expect(otherPost?.commentCount).toBe(0);
    expect(otherPost?.likeCount).toBe(0);
    expect(otherPost?.likes?.map((id) => id.toString())).not.toContain(user._id.toString());
  });
});
