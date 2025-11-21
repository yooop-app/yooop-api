import { api } from '../setup';
import { faker } from '@faker-js/faker';
import { createUser } from '../helpers/userHelper';

describe('POST /experiences Add new Experience', () => {
  it('Should return not acceptable if no parameters are sent in body', async () => {
    const { token } = await createUser({});
    const body = {};

    const res = await api
      .post('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(400);
    expect(res.body.message).toEqual('Request body cannot be empty');
  });

  it('Should return not acceptable if "title" not sent', async () => {
    const { token } = await createUser({});
    const body = {
      locationName: faker.location.city(),
      companyName: faker.company.name(),
      startDate: faker.date.past().toISOString(),
      endDate: null,
      currentWorkplace: true,
    };

    const res = await api
      .post('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(406);
    expect(res.body.message).toEqual('"title" is required');
  });

  it('Should return not acceptable if "locationName" is not sent', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      companyName: faker.company.name(),
      startDate: faker.date.past().toISOString(),
      endDate: null,
      currentWorkplace: true,
    };

    const res = await api
      .post('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(406);
    expect(res.body.message).toEqual('"locationName" is required');
  });

  it('Should return not acceptable if "companyName" is not sent', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      locationName: faker.location.city(),
      startDate: faker.date.past().toISOString(),
      endDate: null,
      currentWorkplace: true,
    };

    const res = await api
      .post('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(406);
    expect(res.body.message).toEqual('"companyName" is required');
  });

  it('Should return not acceptable if "startDate" is not sent', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      locationName: faker.location.city(),
      companyName: faker.company.name(),
      endDate: null,
      currentWorkplace: true,
    };

    const res = await api
      .post('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(406);
    expect(res.body.message).toEqual('"startDate" is required');
  });

  it('Should successfully create a new experience', async () => {
    const { token } = await createUser({});
    const body = {
      title: faker.lorem.sentence(),
      locationName: faker.location.city(),
      companyName: faker.company.name(),
      startDate: faker.date.past().toISOString(),
      endDate: null,
      currentWorkplace: true,
    };

    const res = await api
      .post('/experiences')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(201);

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
