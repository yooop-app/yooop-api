import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { createManyPosts } from '../helpers/postHelper';

describe('GET /users/:userId/posts Get Users Posts', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.get('/users/123123123/posts').expect(401);
  });

  it('Should successfully return users posts list', async () => {
    const { token } = await createUser({});
    const { user } = await createUser({ createPosts: false });
    const count = 5;
    await createManyPosts({ author: user?._id, type: 'post', count, isPostByAdmin: false });
    const res = await api
      .get(`/users/${user._id}/posts`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body).toHaveProperty('results');
    expect(res.body).toHaveProperty('count');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toEqual(count);
    expect(res.body.count).toEqual(count);
  });
});
