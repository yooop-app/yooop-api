import { api } from '../setup';
import { faker } from '@faker-js/faker';
import { createUser } from '../helpers/userHelper';
import { createExperience } from '../helpers/experienceHelper';

describe('PATCH /experiences/:experienceId Update the Experience', () => {
  it('Should return not acceptable if no parameters are sent in body', async () => {
    const { token, user } = await createUser({});
    const experience = await createExperience(user._id);
    const body = {};

    const res = await api
      .patch(`/experiences/${experience._id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(400);
    expect(res.body.message).toEqual('Request body cannot be empty');
  });

  it('Should successfully update the experience', async () => {
    const { token, user } = await createUser({});
    const experience = await createExperience(user._id);
    const body = {
      title: faker.lorem.sentence(),
      locationName: faker.location.city(),
      companyName: faker.company.name(),
      startDate: faker.date.past().toISOString(),
      endDate: new Date().toISOString(),
      currentWorkplace: false,
    };

    const res = await api
      .patch(`/experiences/${experience._id}`)
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(200);

    const results = res.body.results;
    expect(results).toHaveProperty('_id');
    expect(results.title).toEqual(body.title);
    expect(results.companyName).toEqual(body.companyName);
    expect(results.locationName).toEqual(body.locationName);
    expect(results.startDate).toEqual(body.startDate);
    expect(results.endDate).toEqual(body.endDate);
    expect(results.currentWorkplace).toEqual(body.currentWorkplace);
    expect(results).toHaveProperty('user');
  });
});
