import { faker } from '@faker-js/faker';
import { api } from '../setup';
import { createUser } from '../helpers/userHelper';
import { createManyExperiences } from '../helpers/experienceHelper';

describe('GET /experiences Get list of my Experiences', () => {
  it('Should successfully return my experiences', async () => {
    const { token, user } = await createUser({});
    const count = faker.number.int({ min: 10, max: 15 });
    await createManyExperiences(user._id, count);

    const res = await api
      .get('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .expect(200);
    expect(res.body.message).toEqual('Successfully returned my list of experiences');
    expect(res.body.results).toBeInstanceOf(Array);
    expect(res.body.results.length).toEqual(count);
  });
});
