import { api } from '../setup';
import { createUser } from '../helpers/userHelper';

describe('POST /uploads Upload File', () => {
  it('Should return unauthorized if no token is provided', async () => {
    await api.post('/uploads').expect(401);
  });

  it('Should return missing parameters when no file was sent in form data', async () => {
    const { token } = await createUser({});
    await api.post('/uploads').set('Authorization', `Bearer ${token}`).expect(400);
  });

  it('Should successfully upload a file', async () => {
    const { token } = await createUser({});
    const res = await api
      .post('/uploads')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', 'src/tests/uploads/testFile.txt') // Ensure this file exists in your test directory
      .expect(200);
    expect(res.body.message).toEqual('Successfully uploaded file');
    expect(res.body).toHaveProperty('results');
  });
});
