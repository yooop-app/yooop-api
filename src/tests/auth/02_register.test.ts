import { api } from '../setup';
import { faker } from '@faker-js/faker';
import { User } from '../../models';

describe('POST /register', () => {
  it('Should register a new user with valid data', async () => {
    const body = {
      email: faker.internet.email(),
      password: faker.lorem.sentence(3),
      name: faker.person.fullName(),
    };
    const res = await api.post('/register').send(body).expect(201);
    expect(res.body).toHaveProperty('results');
    expect(res.body.results).toHaveProperty('email', body.email);
    await User.updateOne({ email: body.email }, { $set: { isActive: true } });
    await api.post('/login').send({ email: body.email, password: body.password }).expect(200);
  });

  it('Should return 400 if required fields are missing', async () => {
    const res = await api
      .post('/register')
      .send({
        email: '',
        password: '',
      })
      .expect(406);
    expect(res.body).toHaveProperty('message', '"name" is required');
  });

  it('Should return 400 if email is already in use', async () => {
    const body = {
      email: faker.internet.email(),
      password: faker.lorem.sentence(3),
      name: faker.person.fullName(),
    };
    await api.post('/register').send(body).expect(201);
    const res = await api.post('/register').send(body).expect(400);
    expect(res.body).toHaveProperty('message', 'Email already in use');
  });
});
